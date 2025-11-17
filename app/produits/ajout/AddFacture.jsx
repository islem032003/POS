'use client';
import { useState, useEffect } from 'react';
import { FiFileText, FiPlus, FiTrash2, FiSave, FiX } from 'react-icons/fi';

export default function AddFacture() {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [produits, setProduits] = useState([]);
  const [selectedProduits, setSelectedProduits] = useState([]);
  const [formData, setFormData] = useState({
    fournisseur_id: '',
    date_achat: new Date().toISOString().split('T')[0],
    produits: []
  });

  // Charger les fournisseurs et produits au montage
  useEffect(() => {
    fetch('/api/fournisseurs')
      .then(res => res.json())
      .then(data => setFournisseurs(data));

    fetch('/api/produits')
      .then(res => res.json())
      .then(data => setProduits(data));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddProduit = (produit) => {
    setSelectedProduits(prev => {
      const existing = prev.find(p => p.id === produit.id && p.type === produit.type);
      if (existing) {
        return prev.map(p => 
          p.id === produit.id && p.type === produit.type 
            ? { ...p, quantite: (p.quantite || 0) + 1 } 
            : p
        );
      }
      return [...prev, { ...produit, quantite: 1, prix_achat: 0 }];
    });
  };

  const handleProduitChange = (index, field, value) => {
    setSelectedProduits(prev => 
      prev.map((item, i) => 
        i === index ? { ...item, [field]: field === 'quantite' || field === 'prix_achat' ? Number(value) : value } : item
      )
    );
  };

  const handleRemoveProduit = (index) => {
    setSelectedProduits(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Créer le bon d'entrée
      const bonResponse = await fetch('/api/bon-entrer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fournisseur_id: formData.fournisseur_id,
          date_achat: formData.date_achat,
          montant: selectedProduits.reduce((sum, p) => sum + (p.quantite * p.prix_achat), 0)
        })
      });
      
      const bon = await bonResponse.json();
      
      // Ajouter les produits vrac
      const vracProduits = selectedProduits.filter(p => p.type === 'vrac');
      if (vracProduits.length > 0) {
        await fetch('/api/bon-entrer-variantes-vrac', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            vracProduits.map(p => ({
              bon_entrer_id: bon.id,
              variante_vrac_id: p.id,
              quantite: p.quantite,
              prix_achat: p.prix_achat
            }))
          )
        });
      }
      
      // Ajouter les produits emballés
      const emballeProduits = selectedProduits.filter(p => p.type === 'emballé');
      if (emballeProduits.length > 0) {
        await fetch('/api/bon-entrer-variantes-emballees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            emballeProduits.map(p => ({
              bon_entrer_id: bon.id,
              variante_emballee_id: p.id,
              quantite: p.quantite,
              prix_achat: p.prix_achat
            }))
          )
        });
      }
      
      alert('Facture enregistrée avec succès!✅✅✅');
      setSelectedProduits([]);
      setFormData({
        fournisseur_id: '',
        date_achat: new Date().toISOString().split('T')[0],
        produits: []
      });
      
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'enregistrement❌❌❌');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-semibold mb-6 text-green-700 flex items-center">
        <FiFileText className="mr-2" /> Nouvelle Facture Fournisseur
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fournisseur</label>
            <select
              name="fournisseur_id"
              value={formData.fournisseur_id}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              required
            >
              <option value="">Sélectionner un fournisseur</option>
              {fournisseurs.map(f => (
                <option key={f.id} value={f.id}>{f.nom}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date d'achat</label>
            <input
              type="date"
              name="date_achat"
              value={formData.date_achat}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              required
            />
          </div>
        </div>
        
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-700 mb-4">Produits achetés</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher un produit</label>
              <select
                onChange={(e) => {
                  const selected = produits.find(p => p.id === parseInt(e.target.value) && p.type === e.target.selectedOptions[0].dataset.type);
                  if (selected) handleAddProduit(selected);
                  e.target.value = '';
                }}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Sélectionner un produit</option>
                {produits.map(p => (
                  <option 
                    key={`${p.type}-${p.id}`} 
                    value={p.id}
                    data-type={p.type === 'vrac' ? 'vrac' : 'emballé'}
                  >
                    {p.produit_nom} - {p.type} {p.gout || p.type ? `(${p.gout || p.type})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {selectedProduits.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantité</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix d'achat</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {selectedProduits.map((produit, index) => (
                    <tr key={`${produit.type}-${produit.id}-${index}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {produit.produit_nom} {produit.gout ? `(${produit.gout})` : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {produit.type === 'vrac' ? 'Vrac' : 'Emballé'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="1"
                          value={produit.quantite}
                          onChange={(e) => handleProduitChange(index, 'quantite', e.target.value)}
                          className="w-20 p-1 border border-gray-300 rounded-md"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={produit.prix_achat}
                          onChange={(e) => handleProduitChange(index, 'prix_achat', e.target.value)}
                          className="w-24 p-1 border border-gray-300 rounded-md"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {(produit.quantite * produit.prix_achat).toFixed(2)} €
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleRemoveProduit(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50">
                    <td colSpan="4" className="px-6 py-4 text-right font-medium">Total</td>
                    <td className="px-6 py-4 font-medium">
                      {selectedProduits.reduce((sum, p) => sum + (p.quantite * p.prix_achat), 0).toFixed(2)} €
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
        
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              setSelectedProduits([]);
              setFormData({
                fournisseur_id: '',
                date_achat: new Date().toISOString().split('T')[0],
                produits: []
              });
            }}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 flex items-center"
          >
            <FiX className="mr-2" /> Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 flex items-center"
            disabled={selectedProduits.length === 0 || !formData.fournisseur_id}
          >
            <FiSave className="mr-2" /> Enregistrer la Facture
          </button>
        </div>
      </form>
    </div>
  );
}