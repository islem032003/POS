'use client';

import { useEffect, useState, useRef } from 'react';
import { FiPackage, FiShoppingBag, FiSearch, FiCamera, FiStopCircle, FiEdit, FiPrinter } from 'react-icons/fi';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';
import { useRouter } from 'next/navigation';

export default function ProduitsTable() {
  const router = useRouter();
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchNom, setSearchNom] = useState('');
  const [searchCode, setSearchCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    fetch('/api/produits')
      .then(res => res.json())
      .then(data => {
        // Transformer les données de l'API pour correspondre à la structure attendue
        const transformedData = data.map(item => ({
          id: item.id,
          produit_id: item.produit_id,
          type: item.categorie === 'vrac' ? 'vrac' : 'emballé',
          produit_nom: item.produit_nom,
          prix_vente: item.prix_vente,
          stock: item.stock,
          code_balance: item.code_balance,
          code_barre: item.code_barre,
          prix_achat: item.prix_achat,
          prix_vente_gros: item.prix_vente_gros,
          code_barre_sortie: item.code_barre_sortie,
          date_expiration: item.date_expiration,
          code_barre_palette: item.code_barre_palette,
          nbre_pcs_palette: item.nbre_pcs_palette,
          gout: item.gout,
          // Pour les produits vrac
          ...(item.categorie === 'vrac' && { type_vrac: item.type }),
          // Pour les produits emballés
          ...(item.categorie === 'emballé' && { gout: item.gout })
        }));
        
        setProduits(transformedData);
        setLoading(false);
      })
      .catch(error => {
        console.error("Erreur lors du chargement des produits:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    audioRef.current = new Audio('/bip.mp3');
  }, []);

  const filteredProduits = produits.filter(produit => {
    const nomMatch = produit.produit_nom.toLowerCase().includes(searchNom.toLowerCase());
    const codeMatch = searchCode === '' || 
                     (produit.code_barre?.includes(searchCode)) || 
                     (produit.code_balance?.includes(searchCode));
    return nomMatch && codeMatch;
  });

  const handleScan = (result) => {
    if (result) {
      setSearchCode(result.text);
      setShowScanner(false);
      audioRef.current.play().catch(e => console.log("Erreur audio:", e));
    }
  };

  const printBarcode = (code) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Code-barres ${code}</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
        </head>
        <body>
          <svg id="barcode"></svg>
          <script>
            JsBarcode("#barcode", "${code}", {
              format: "CODE128",
              lineColor: "#000",
              width: 2,
              height: 50,
              displayValue: true
            });
            setTimeout(() => window.print(), 300);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-green-700">
        🛒 Inventaire des Produits
      </h1>

      {/* Barre de recherche */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
            value={searchNom}
            onChange={(e) => setSearchNom(e.target.value)}
          />
        </div>
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par code..."
            className="w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
          />
          <button 
            onClick={() => setShowScanner(true)}
            className="absolute right-3 top-2.5 text-blue-500 hover:text-blue-700"
          >
            <FiCamera className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scanner */}
      {showScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Scanner code-barres</h2>
              <button onClick={() => setShowScanner(false)} className="text-red-500">
                <FiStopCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="border-4 border-green-400 rounded-lg overflow-hidden">
              <BarcodeScannerComponent
                width={500}
                height={300}
                onUpdate={(err, result) => result && handleScan(result)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tableau des produits */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="text-center py-8">Chargement...</div>
        ) : filteredProduits.length === 0 ? (
          <div className="text-center py-8">Aucun produit trouvé</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Détails</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Codes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProduits.map(produit => (
                  <tr key={`${produit.type}-${produit.id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {produit.type === 'vrac' ? (
                          <FiShoppingBag className="h-5 w-5 text-green-500 mr-2" />
                        ) : (
                          <FiPackage className="h-5 w-5 text-blue-500 mr-2" />
                        )}
                        <span className="capitalize">{produit.type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {produit.produit_nom}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {produit.type === 'vrac' ? (
                        <>
                          <div>Type: {produit.type_vrac || '-'}</div>
                          <div>Code balance: {produit.code_balance || '-'}</div>
                        </>
                      ) : (
                        <>
                          <div>Goût: {produit.gout || '-'}</div>
                          <div>Expiration: {produit.date_expiration || '-'}</div>
                        </>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      <div>Vente: {produit.prix_vente.toFixed(2)}€</div>
                      {produit.prix_vente_gros && (
                        <div className="text-sm">Gros: {produit.prix_vente_gros.toFixed(2)}€</div>
                      )}
                      {produit.prix_achat && (
                        <div className="text-sm">Achat: {produit.prix_achat.toFixed(2)}€</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${
                        (produit.type === 'vrac' && produit.stock > 10) ||
                        (produit.type !== 'vrac' && produit.stock > 20)
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {produit.type === 'vrac' ? `${produit.stock} kg` : `${produit.stock} unités`}
                      </span>
                      {produit.nbre_pcs_palette && (
                        <div className="text-xs mt-1">Palette: {produit.nbre_pcs_palette} pcs</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      <div className="space-y-1">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm block">
                          {produit.type === 'vrac' ? produit.code_balance : produit.code_barre}
                        </code>
                        {produit.code_barre_palette && (
                          <code className="bg-gray-100 px-2 py-1 rounded text-sm block">
                            Palette: {produit.code_barre_palette}
                          </code>
                        )}
                        {produit.code_barre_sortie && (
                          <code className="bg-gray-100 px-2 py-1 rounded text-sm block">
                            Sortie: {produit.code_barre_sortie.split(',').length} codes
                          </code>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/stock/${produit.type}/${produit.id}`)}
                          className="text-blue-500 hover:text-blue-700"
                        >
                          <FiEdit className="h-5 w-5" />
                        </button>
                        {produit.code_barre && (
                          <button
                            onClick={() => printBarcode(produit.code_barre)}
                            className="text-green-500 hover:text-green-700"
                          >
                            <FiPrinter className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}