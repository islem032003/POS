'use client';
import { useState, useEffect, useRef } from 'react';
import { FiPrinter, FiPlus, FiTrash2, FiSave, FiDollarSign, FiSearch, FiChevronLeft, FiChevronRight, FiCamera, FiStopCircle } from 'react-icons/fi';
import { useReactToPrint } from 'react-to-print';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';

export default function PointDeVente() {
  const [produits, setProduits] = useState([]);
  const [panier, setPanier] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPret, setIsPret] = useState(false);
  const [ticketNum, setTicketNum] = useState(1);
  const [scannerActive, setScannerActive] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [currentTickets, setCurrentTickets] = useState([]);
  const [currentTicketIndex, setCurrentTicketIndex] = useState(-1);
  const ticketRef = useRef();
  const searchInputRef = useRef();
  const audioRef = useRef(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [newClient, setNewClient] = useState({
  nom: '',
  prenom: '',
  telephone1: '',
  telephone2: ''
});
         

    

  // Formatage de date cohérent
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR');
  };

  // Charger les produits, tickets et numéro de ticket
  useEffect(() => {
  fetch('/api/tickets/aujourdhui')
    .then(res => res.json())
    .then(data => {
      // Garder l'ordre inverse (le plus récent d'abord)
      setCurrentTickets(data);
      // Positionner sur le premier ticket (le plus récent)
      setCurrentTicketIndex(0);
    });
}, []);
  useEffect(() => {
    fetch('/api/produits')
      .then(res => res.json())
      .then(data => setProduits(data))
      .catch(error => console.error('Erreur chargement produits:', error));

    fetch('/api/tickets/dernier-num')
      .then(res => res.json())
      .then(data => setTicketNum(data.num + 1))
      .catch(error => console.error('Erreur chargement dernier numéro:', error));

    fetch('/api/tickets/aujourdhui')
    .then(res => res.json())
    .then(data => {
      // Inverser l'ordre du tableau avant de le stocker
      const ticketsInverses = [...data].reverse();
      setCurrentTickets(ticketsInverses);
      if (ticketsInverses.length > 0) {
        setCurrentTicketIndex(ticketsInverses.length - 1); // Sélectionner le dernier (le plus récent)
      }
    })
    .catch(error => console.error('Erreur chargement tickets du jour:', error));


    // Initialiser l'audio
    audioRef.current = new Audio('/bip.mp3');
  }, []);

  // Gestion du scanner USB
  useEffect(() => {
    if (!scannerActive) return;

    const handleKeyPress = (e) => {
      if (e.key === 'Enter') {
        const codeBarre = e.target.value.trim();
        if (codeBarre) {
          ajouterProduitParCodeBarre(codeBarre);
          e.target.value = '';
        }
      }
    };

    const input = searchInputRef.current;
    if (input) {
      input.addEventListener('keypress', handleKeyPress);
      return () => {
        input.removeEventListener('keypress', handleKeyPress);
      };
    }
  }, [scannerActive, produits]);


          const handleClientSearch = async (term) => {
  try {
    const res = await fetch(`/api/clients?search=${term}`);
    const data = await res.json();
    setClients(data);
  } catch (error) {
    console.error('Error searching clients:', error);
  }
};

const handleCreateClient = async () => {
  if (!newClient.nom || !newClient.prenom || !newClient.telephone1) {
    alert('Nom, prénom et téléphone 1 sont obligatoires');
    return;
  }

  try {
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClient)
    });
    const createdClient = await res.json();
    setSelectedClient(createdClient);
    setShowClientModal(false);
  } catch (error) {
    console.error('Error creating client:', error);
    alert('Erreur lors de la création du client');
  }
};

const handlePretToggle = () => {
  if (!isPret) {
    setShowClientModal(true);
    handleClientSearch('');
  } else {
    setSelectedClient(null);
    setIsPret(false);
  }
};

  // Gestion du scanner webcam
  const handleScan = async (result) => {
  if (!result?.text) return;

  // Normalisation du code scanné
  const codeScanne = result.text.trim().toUpperCase();
  console.log('Code scanné normalisé:', codeScanne);

  // Debug: Affiche tous les produits et leurs codes
  console.log('Produits disponibles:', produits.map(p => ({
    nom: p.produit_nom,
    code_barre: p.code_barre,
    code_balance: p.code_balance
  })));

  // Recherche insensible à la casse et aux espaces
  const produitTrouve = produits.find(p => 
    (p.code_barre && p.code_barre.trim().toUpperCase() === codeScanne) ||
    (p.code_balance && p.code_balance.trim().toUpperCase() === codeScanne)
  );

  if (produitTrouve) {
    console.log('Produit trouvé:', produitTrouve);
    ajouterAuPanier(produitTrouve);
    setShowScanner(false);
    audioRef.current.play().catch(e => console.error("Erreur audio:", e));
  } else {
    console.error('Aucun produit trouvé pour:', codeScanne);
    alert(`Produit non trouvé pour le code: ${codeScanne}`);
  }
};

  const ajouterProduitParCodeBarre = (codeBarre) => {
    const produit = produits.find(p => 
      (p.type === 'emballé' && p.code_barre === codeBarre) || 
      (p.type === 'vrac' && p.code_barre === codeBarre)
    );

    if (produit) {
      // Jouer le son de scan réussi
      if (audioRef.current) {
        audioRef.current.play().catch(e => console.log("Erreur de lecture audio:", e));
      }
      ajouterAuPanier(produit);
    } else {
      alert('Produit non trouvé pour le code-barre : ' + codeBarre);
      console.log('Produit non trouvé pour le code-barre:', codeBarre);
    }
  };

  const ajouterAuPanier = (produit) => {
    setPanier(prev => {
      const existing = prev.find(p => 
        p.id === produit.id && p.type === produit.type
      );

      if (existing) {
        return prev.map(p => 
          p.id === produit.id && p.type === produit.type
            ? { 
                ...p, 
                quantite: p.type === 'vrac' 
                  ? parseFloat(p.quantite) + 1 
                  : parseInt(p.quantite) + 1 
              }
            : p
        );
      }

      return [...prev, { 
        ...produit, 
        quantite: produit.type === 'vrac' ? 1.0 : 1,
        prix_vente: produit.prix_vente
      }];
    });
  };

  const modifierQuantite = (index, nouvelleQuantite) => {
    if (nouvelleQuantite <= 0) return;
    
    setPanier(prev => 
      prev.map((item, i) => 
        i === index ? { ...item, quantite: nouvelleQuantite } : item
      )
    );
  };

  const supprimerDuPanier = (index) => {
    setPanier(prev => prev.filter((_, i) => i !== index));
  
  };
    const togglePrixGros = (index) => {
  setPanier(prev => 
    prev.map((item, i) => 
      i === index 
        ? { ...item, usePrixGros: !item.usePrixGros } 
        : item
    )
  );
};

const calculerTotal = () => {
  return panier.reduce((total, item) => {
    const prix = item.usePrixGros && item.prix_vente_gros 
      ? item.prix_vente_gros 
      : item.prix_vente;
    return total + (item.quantite * prix);
  }, 0).toFixed(2);
};

  

 const enregistrerEtImprimer = async () => {
  if (panier.length === 0) {
    alert('Le panier est vide');
    return;
  }

  if (isPret && !selectedClient) {
    alert('Veuillez sélectionner un client pour les ventes à crédit');
    return;
  }

  const total = parseFloat(calculerTotal());

  try {
    const ticketResponse = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        num: ticketNum,
        montant: total,
        pret: isPret,
        client_id: isPret ? selectedClient.id : null
      })
    });
    // ... reste du code inchangé

      
      if (!ticketResponse.ok) {
        const errorData = await ticketResponse.text();
        throw new Error(`Erreur création ticket: ${ticketResponse.status} - ${errorData}`);
      }
      
      const ticket = await ticketResponse.json();
      console.log('Ticket créé avec succès:', ticket);
      
      // 2. Traiter les produits emballés
      const emballes = panier.filter(p => p.type === 'emballé');
      console.log('Produits emballés à traiter:', emballes.length);
      
      if (emballes.length > 0) {
        const emballesData = emballes.map(p => ({
          ticket_id: ticket.id,
          variante_emballee_id: p.id,
          quantite: parseInt(p.quantite),
          prix_vente: parseFloat(p.prix_vente)
        }));
        
        console.log('Données emballées à envoyer:', emballesData);
        
        const emballesResponse = await fetch('/api/ticket-variantes-emballees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(emballesData)
        });
        
        if (!emballesResponse.ok) {
          const errorData = await emballesResponse.text();
          throw new Error(`Erreur variantes emballées: ${emballesResponse.status} - ${errorData}`);
        }
        
        const emballesResult = await emballesResponse.json();
        console.log('Variantes emballées créées:', emballesResult);

        // Mettre à jour les stocks des produits emballés
        for (const produit of emballes) {
          try {
            const stockResponse = await fetch(`/api/variantes-emballees/${produit.id}/stock`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                stock: produit.stock - produit.quantite 
              })
            });
            
            if (!stockResponse.ok) {
              console.warn(`Erreur mise à jour stock emballé ${produit.id}:`, stockResponse.status);
            }
          } catch (stockError) {
            console.warn(`Erreur stock emballé ${produit.id}:`, stockError);
          }
        }
      }
      
      // 3. Traiter les produits vrac
      const vrac = panier.filter(p => p.type === 'vrac');
      console.log('Produits vrac à traiter:', vrac.length);
      
      if (vrac.length > 0) {
        const vracData = vrac.map(p => ({
          ticket_id: ticket.id,
          variante_vrac_id: p.id,
          quantite: parseFloat(p.quantite),
          prix_vente: parseFloat(p.prix_vente)
        }));
        
        console.log('Données vrac à envoyer:', vracData);
        
        const vracResponse = await fetch('/api/ticket-variantes-vrac', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(vracData)
        });
        
        if (!vracResponse.ok) {
          const errorData = await vracResponse.text();
          throw new Error(`Erreur variantes vrac: ${vracResponse.status} - ${errorData}`);
        }
        
        const vracResult = await vracResponse.json();
        console.log('Variantes vrac créées:', vracResult);

        // Mettre à jour les stocks des produits vrac
        for (const produit of vrac) {
          try {
            const stockResponse = await fetch(`/api/variantes-vrac/${produit.id}/stock`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                stock: produit.stock - produit.quantite 
              })
            });
            
            if (!stockResponse.ok) {
              console.warn(`Erreur mise à jour stock vrac ${produit.id}:`, stockResponse.status);
            }
          } catch (stockError) {
            console.warn(`Erreur stock vrac ${produit.id}:`, stockError);
          }
        }
      }
      
      // 4. Mettre à jour la liste des tickets
      try {
        const updatedTicketsResponse = await fetch('/api/tickets/aujourdhui');
        if (updatedTicketsResponse.ok) {
          const updatedTickets = await updatedTicketsResponse.json();
          setCurrentTickets(updatedTickets);
          setCurrentTicketIndex(updatedTickets.length - 1);
        }
      } catch (ticketsError) {
        console.warn('Erreur rechargement tickets:', ticketsError);
      }
      
      // 5. Imprimer le ticket
      handlePrint();
      
      // 6. Réinitialiser pour le prochain ticket
      setPanier([]);
      setIsPret(false);
      setTicketNum(prev => prev + 1);
      
      console.log('Ticket enregistré et imprimé avec succès');
      
    } catch (error) {
      console.error('Erreur complète lors de l\'enregistrement:', error);
      alert(`Erreur lors de l'enregistrement du ticket: ${error.message}`);
    }
  };

  const handlePrint = useReactToPrint({
    content: () => ticketRef.current,
    pageStyle: `
      @page { size: 80mm 200mm; margin: 0; }
      @media print { 
        body { width: 80mm; font-size: 12px; }
        table { width: 100%; }
      }
    `
  });

 const chargerTicketPrecedent = () => {
  // Aller vers le ticket plus ancien (index suivant dans le tableau)
  if (currentTicketIndex < currentTickets.length - 1) {
    const newIndex = currentTicketIndex + 1;
    setCurrentTicketIndex(newIndex);
    chargerTicket(currentTickets[newIndex].id);
  }
};

const chargerTicketSuivant = () => {
  // Revenir vers le ticket plus récent (index précédent dans le tableau)
  if (currentTicketIndex > 0) {
    const newIndex = currentTicketIndex - 1;
    setCurrentTicketIndex(newIndex);
    chargerTicket(currentTickets[newIndex].id);
  }
};

  const chargerTicket = async (ticketId) => {
    try {
      const [emballes, vrac] = await Promise.all([
        fetch(`/api/ticket-variantes-emballees?ticket_id=${ticketId}`).then(res => res.json()),
        fetch(`/api/ticket-variantes-vrac?ticket_id=${ticketId}`).then(res => res.json())
      ]);

      const produits = [...emballes, ...vrac].map(item => ({
        ...item,
        type: item.variante_emballee_id ? 'emballé' : 'vrac',
        id: item.variante_emballee_id || item.variante_vrac_id
      }));

      // Récupérer les détails complets des produits
      const produitsComplets = await Promise.all(
        produits.map(async p => {
          const endpoint = p.type === 'emballé' 
            ? `/api/variantes-emballees/${p.id}`
            : `/api/variantes-vrac/${p.id}`;
          
          const details = await fetch(endpoint).then(res => res.json());
          return {
            ...p,
            ...details,
            quantite: p.quantite,
            prix_vente: p.prix_vente
          };
        })
      );

      setPanier(produitsComplets);
    } catch (error) {
      console.error('Erreur lors du chargement du ticket:', error);
    }
  };

  const produitsFiltres = produits.filter(p =>
    p.produit_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.gout && p.gout.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.code_barre && p.code_barre.includes(searchTerm))
  );

  return (
    
    <div className="container mx-auto p-4 ml-60 pl-5">
      <h1 className="text-3xl font-bold mb-6 text-center text-green-700">
        Point de Vente
      </h1> 
      {showClientModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-md">
      <h2 className="text-xl font-bold mb-4">Sélection du client</h2>
      
      <div className="mb-4">
        <input
          type="text"
          placeholder="Rechercher client..."
          value={clientSearchTerm}
          onChange={(e) => {
            setClientSearchTerm(e.target.value);
            handleClientSearch(e.target.value);
          }}
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="max-h-60 overflow-y-auto mb-4 border rounded">
        {clients.length > 0 ? (
          clients.map(client => (
            <div 
              key={client.id}
              onClick={() => {
                setSelectedClient(client);
                setIsPret(true);
                setShowClientModal(false);
              }}
              className={`p-2 hover:bg-gray-100 cursor-pointer ${selectedClient?.id === client.id ? 'bg-blue-50' : ''}`}
            >
              <p className="font-medium">{client.nom} {client.prenom}</p>
              <p className="text-sm">{client.telephone1}</p>
            </div>
          ))
        ) : (
          <div className="p-4 text-center text-gray-500">
            {clientSearchTerm ? 'Aucun client trouvé' : 'Commencez à taper pour rechercher'}
          </div>
        )}
      </div>

      <div className="border-t pt-4">
        <h3 className="font-bold mb-2">Nouveau client</h3>
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Nom*"
            value={newClient.nom}
            onChange={(e) => setNewClient({...newClient, nom: e.target.value})}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="Prénom*"
            value={newClient.prenom}
            onChange={(e) => setNewClient({...newClient, prenom: e.target.value})}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="Téléphone 1*"
            value={newClient.telephone1}
            onChange={(e) => setNewClient({...newClient, telephone1: e.target.value})}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="Téléphone 2 (optionnel)"
            value={newClient.telephone2}
            onChange={(e) => setNewClient({...newClient, telephone2: e.target.value})}
            className="w-full p-2 border rounded"
          />
        </div>
        <div className="flex justify-end space-x-2 mt-4">
          <button
            onClick={() => setShowClientModal(false)}
            className="px-4 py-2 bg-gray-200 rounded"
          >
            Annuler
          </button>
          <button
            onClick={handleCreateClient}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Créer et sélectionner
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      {/* Scanner Webcam */}
      {showScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Scanner code balance</h2>
              <button
                onClick={() => setShowScanner(false)}
                className="text-red-500 hover:text-red-700"
              >
                <FiStopCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="border-4 border-green-400 rounded-lg overflow-hidden">
              <BarcodeScannerComponent
                width={500}
                height={300}
                onUpdate={(err, result) => {
                  if (result) handleScan(result);
                }}
              />
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p>Placez le code balance dans le cadre pour le scanner.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section recherche et produits */}
        <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow relative">
  <button
    type="button"
    onClick={() => setShowScanner(true)}
    className="absolute right-2 top-2 text-green-500 hover:text-green-700"
    title="Scanner le code balance"
  >
    <FiCamera className="h-5 w-5" />
  </button>

  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Recherche produit
    </label>
    <div className="relative">
      <input
        ref={searchInputRef}
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Nom, goût, type ou code-barre..."
        className="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
      />
      <FiSearch className="absolute left-3 top-3 text-gray-400" />
    </div>
  </div>

  <div className="flex items-center mb-4">
    <input
      type="checkbox"
      id="scanner-toggle"
      checked={scannerActive}
      onChange={() => setScannerActive(!scannerActive)}
      className="mr-2"
    />
    <label htmlFor="scanner-toggle" className="text-sm text-gray-700">
      Mode scanner USB (appuyez sur Entrée après scan)
    </label>
  </div>

  <div className="h-96 overflow-y-auto border rounded-lg">
    {produitsFiltres.length > 0 ? (
      <ul className="divide-y divide-gray-200">
        {produitsFiltres.map((produit) => (
          <li key={`${produit.categorie}-${produit.id}`} className="p-3 hover:bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                {/* Nom complet du produit avec type ou goût */}
                <p className="font-medium">
                  {produit.produit_nom}
                  {produit.categorie === 'vrac' && produit.type && ` - ${produit.type}`}
                  {produit.categorie === 'emballé' && produit.gout && ` (${produit.gout})`}
                </p>
                
                {/* Détails supplémentaires */}
                <div className="text-sm text-gray-600">
                 
                  <p className="font-semibold text-green-700">
                    {produit.prix_vente?.toFixed(2)} €
                    {produit.prix_vente_gros && ` | Gros: ${produit.prix_vente_gros.toFixed(2)} €`}
                  </p>
                  
                </div>
              </div>
              <button
                onClick={() => ajouterAuPanier(produit)}
                className="p-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200"
                title="Ajouter au panier"
              >
                <FiPlus />
              </button>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <div className="p-4 text-center text-gray-500">
        Aucun produit trouvé
      </div>
    )}
  </div>
</div>
         {/* fin Section recherche et produits */}

        {/* Section panier */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-semibold">Ticket #{ticketNum}</h2>
              {currentTickets.length > 0 && (
              <div className="flex items-center space-x-2">
               <button
               onClick={chargerTicketPrecedent}
               disabled={currentTicketIndex >= currentTickets.length - 1}
               className={`p-1 rounded ${currentTicketIndex >= currentTickets.length - 1 ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'}`}
               title="Ticket plus ancien"
                                                >
                     <FiChevronLeft className="h-5 w-5" />
               </button>
              <span className="text-sm">
             {currentTickets.length - currentTicketIndex}/{currentTickets.length}
            </span>
                 <button
                 onClick={chargerTicketSuivant}
                    disabled={currentTicketIndex <= 0}
                   className={`p-1 rounded ${currentTicketIndex <= 0 ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'}`}
                  title="Ticket plus récent"
                 >
                <FiChevronRight className="h-5 w-5" />
                    </button>
                      </div>
              )}
            </div>
            <div className="flex space-x-2">
            <button
              onClick={handlePretToggle}
             className={`px-4 py-2 rounded-lg flex items-center ${isPret ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                               >
                  <FiDollarSign className="mr-2" />
                       {isPret ? `Crédit (${selectedClient?.nom || 'Client'})` : 'Comptant'}
                          </button>
              <button
                onClick={enregistrerEtImprimer}
                disabled={panier.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center disabled:bg-gray-300"
              >
                <FiSave className="mr-2" />
                Enregistrer & Imprimer
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
  <table className="min-w-full divide-y divide-gray-200">
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantité</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-gray-200">
      {panier.length > 0 ? (
        panier.map((item, index) => (
          <tr key={`${item.type}-${item.id}-${index}`} className="hover:bg-gray-50">
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex flex-col">
                <span className="font-medium">
                  {item.produit_nom}
                  {item.categorie === 'vrac' && item.type && ` - ${item.type}`}
                  {item.categorie === 'emballé' && item.gout && ` (${item.gout})`}
                </span>
                {item.code_balance && <span className="text-xs text-gray-500">Code: {item.code_balance}</span>}
                {item.code_barre && <span className="text-xs text-gray-500">Code: {item.code_barre}</span>}
              </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                item.categorie === 'vrac' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
              }`}>
                {item.categorie === 'vrac' ? 'Vrac' : 'Emballé'}
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center gap-2">
                {item.prix_vente_gros && (
                  <button
                    onClick={() => togglePrixGros(index)}
                    className={`p-1 rounded-full ${
                      item.usePrixGros 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 text-gray-700'
                    }`}
                    title="Utiliser prix gros"
                  >
                    <FiDollarSign className="h-3 w-3" />
                  </button>
                )}
                <span>
                  {item.usePrixGros && item.prix_vente_gros 
                    ? item.prix_vente_gros.toFixed(2) 
                    : item.prix_vente.toFixed(2)} DA
                </span>
              </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <input
                type="number"
                step={item.categorie === 'vrac' ? '0.1' : '1'}
                min={item.categorie === 'vrac' ? '0.1' : '1'}
                value={item.quantite}
                onChange={(e) => {
                  const newValue = parseFloat(e.target.value);
                  if (!isNaN(newValue)) {
                    modifierQuantite(index, newValue);
                  }
                }}
                className="w-20 p-1 border border-gray-300 rounded-md"
              />
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              {item.categorie === 'vrac' ? (
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={(
                    item.quantite * 
                    (item.usePrixGros && item.prix_vente_gros 
                      ? item.prix_vente_gros 
                      : item.prix_vente)
                  ).toFixed(2)}
                  onChange={(e) => {
                    const newTotal = parseFloat(e.target.value);
                    if (!isNaN(newTotal)) {
                      const currentPrice = item.usePrixGros && item.prix_vente_gros 
                        ? item.prix_vente_gros 
                        : item.prix_vente;
                      const newQuantity = newTotal / currentPrice;
                      modifierQuantite(index, newQuantity);
                    }
                  }}
                  className="w-20 p-1 border border-gray-300 rounded-md"
                />
              ) : (
                (item.quantite * 
                 (item.usePrixGros && item.prix_vente_gros 
                   ? item.prix_vente_gros 
                   : item.prix_vente)
                ).toFixed(2) + ' €'
              )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <button
                onClick={() => supprimerDuPanier(index)}
                className="text-red-600 hover:text-red-800"
                title="Supprimer du panier"
              >
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
            Aucun produit dans le panier
          </td>
        </tr>
      )}
    </tbody>
    <tfoot className="bg-gray-50">
      <tr>
        <td colSpan="4" className="px-6 py-4 text-right font-bold">Total</td>
        <td className="px-6 py-4 font-bold">{calculerTotal()} €</td>
        <td></td>
      </tr>
    </tfoot>
  </table>
</div>

          {/* Ticket pour impression (caché à l'écran) */}
          <div className="hidden">
            <div ref={ticketRef} className="p-4 ticket-print" style={{ width: '80mm' }}>
              <div className="text-center mb-2">
                <h2 className="text-lg font-bold">VOTRE MAGASIN</h2>
                <p className="text-sm">Adresse: 123 Rue Principale</p>
                <p className="text-sm">Tél: 01 23 45 67 89</p>
              </div>
              
              <div className="border-t border-b border-black py-2 my-2">
                <p className="text-center font-bold">TICKET DE VENTE</p>
                <p className="text-center">N°: {ticketNum}</p>
                <p className="text-center">Date: {formatDate(new Date())}</p>
                <p className="text-center">Mode: {isPret ? 'CREDIT' : 'CASH'}</p>
              </div>
              
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-black">
                    <th className="text-left pb-1">Produit</th>
                    <th className="text-right pb-1">Qte</th>
                    <th className="text-right pb-1">Prix</th>
                    <th className="text-right pb-1">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {panier.map((item, index) => (
                    <tr key={`print-${index}`} className="border-b border-gray-200">
                      <td className="py-1">
                        {item.produit_nom} {item.gout && `(${item.gout})`}
                        <br />
                        <small>{item.type === 'vrac' ? 'Vrac' : 'Emballé'}</small>
                      </td>
                      <td className="text-right py-1">{item.type === 'vrac' ? item.quantite.toFixed(2) : item.quantite}</td>
                      <td className="text-right py-1">{item.prix_vente?.toFixed(2)}</td>
                      <td className="text-right py-1">{(item.quantite * item.prix_vente).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="3" className="text-right pt-2 font-bold">TOTAL</td>
                    <td className="text-right pt-2 font-bold">{calculerTotal()} €</td>
                  </tr>
                </tfoot>
              </table>
              
              <div className="border-t border-black mt-4 pt-2 text-center text-xs">
                 <p className="text-center">Mode: {isPret ? 'CREDIT' : 'CASH'}</p>
                   {isPret && selectedClient && (
             <p className="text-center">
            Client: {selectedClient.nom} {selectedClient.prenom}
            </p>
            )}
                <p>Merci pour votre visite !</p>
                <p>TVA non applicable, art. 293 B du CGI</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}