'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FiSave, FiTrash2, FiArrowLeft, FiEdit, FiPrinter, FiX, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ProduitDetail() {
  const { type, id } = useParams();
  const router = useRouter();
  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchProduit = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/produits/${type}/${id}`);
        if (!res.ok) throw new Error('Produit non trouvé');
        const data = await res.json();
        setProduit(data);
        setFormData(data);
      } catch (error) {
        toast.error(error.message);
        router.push('/stock');
      } finally {
        setLoading(false);
      }
    };

    fetchProduit();
  }, [type, id, router]);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // Préparer les données selon le type de produit
    const requestData = {
      ...formData,
      // Pour les produits vrac
      ...(type === 'vrac' && { 
        type: formData.type,
        code_balance: formData.code_balance 
      }),
      // Pour les produits emballés
      ...(type === 'emballé' && {
        code_barre: formData.code_barre,
        gout: formData.gout,
        date_expiration: formData.date_expiration
      }),
      // Champs communs
      prix_vente: parseFloat(formData.prix_vente),
      stock: type === 'vrac' ? parseFloat(formData.stock) : parseInt(formData.stock),
      prix_achat: formData.prix_achat ? parseFloat(formData.prix_achat) : null,
      prix_vente_gros: formData.prix_vente_gros ? parseFloat(formData.prix_vente_gros) : null
    };

    // Supprimer le champ produit_nom qui n'est pas dans la table variantes
    delete requestData.produit_nom;

    const res = await fetch(`/api/produits/${type}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Échec de la mise à jour');
    }

    const updatedData = await res.json();
    setProduit(updatedData);
    setIsEditing(false);
    toast.success('Produit mis à jour avec succès');
  } catch (error) {
    console.error('Erreur:', error);
    toast.error(`Erreur: ${error.message}`);
  }
};

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/produits/${type}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Échec de la suppression');
      
      toast.success('Produit supprimé avec succès');
      router.push('/stock');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const printBarcode = (code) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Code-barres ${code}</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <style>
            @media print {
              body { margin: 0; padding: 0; }
              @page { size: 80mm 50mm; margin: 0; }
            }
          </style>
        </head>
        <body>
          <svg id="barcode"></svg>
          <script>
            JsBarcode("#barcode", "${code}", {
              format: "CODE128",
              lineColor: "#000",
              width: 2,
              height: 50,
              displayValue: true,
              fontSize: 16,
              margin: 10
            });
            setTimeout(() => { window.print(); window.close(); }, 300);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!produit) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-700">Produit non trouvé</h2>
          <button 
            onClick={() => router.push('/stock')}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 ml-60 pl-8">
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => router.push('/stock')}
          className="flex items-center text-blue-500 hover:text-blue-700 transition"
        >
          <FiArrowLeft className="mr-2" /> Retour
        </button>
        
        <div className="flex space-x-3">
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              <FiEdit className="mr-2" /> Modifier
            </button>
          )}
          
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              <FiTrash2 className="mr-2" /> Supprimer
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleDelete}
                className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                <FiCheck className="mr-2" /> Confirmer
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex items-center px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                <FiX className="mr-2" /> Annuler
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">
            {produit.produit_nom} - <span className="capitalize">{type}</span>
          </h1>
          <p className="text-gray-600 mt-1">ID: {id}</p>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Informations de base */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Informations de base</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom du produit</label>
                  <input
                    type="text"
                    name="produit_nom"
                    value={formData.produit_nom || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>

                {type === 'vrac' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Code balance</label>
                    <input
                      type="text"
                      name="code_balance"
                      value={formData.code_balance || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Goût</label>
                      <input
                        type="text"
                        name="gout"
                        value={formData.gout || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Code barre</label>
                      <input
                        type="text"
                        name="code_barre"
                        value={formData.code_barre || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        required
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Stock et prix */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Stock et prix</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock ({type === 'vrac' ? 'kg' : 'unités'})
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock || ''}
                    onChange={handleInputChange}
                    step={type === 'vrac' ? '0.1' : '1'}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix de vente (€)</label>
                  <input
                    type="number"
                    name="prix_vente"
                    value={formData.prix_vente || ''}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix de gros (€)</label>
                  <input
                    type="number"
                    name="prix_vente_gros"
                    value={formData.prix_vente_gros || ''}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix d'achat (€)</label>
                  <input
                    type="number"
                    name="prix_achat"
                    value={formData.prix_achat || ''}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Options supplémentaires */}
              {type !== 'vrac' && (
                <div className="space-y-4 md:col-span-2">
                  <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Options emballées</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date d'expiration</label>
                      <input
                        type="date"
                        name="date_expiration"
                        value={formData.date_expiration || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Code barre palette</label>
                      <input
                        type="text"
                        name="code_barre_palette"
                        value={formData.code_barre_palette || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nombre par palette</label>
                      <input
                        type="number"
                        name="nbre_pcs_palette"
                        value={formData.nbre_pcs_palette || ''}
                        onChange={handleInputChange}
                        min="1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-4 pt-6 mt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition flex items-center"
              >
                <FiX className="mr-2" /> Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center"
              >
                <FiSave className="mr-2" /> Enregistrer
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Section Informations */}
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Informations produit</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Type:</span>
                      <span className="capitalize text-gray-900">{type}</span>
                    </div>
                    {type !== 'vrac' && (
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Goût:</span>
                        <span className="text-gray-900">{produit.gout || 'Non spécifié'}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Code:</span>
                      <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                        {type === 'vrac' ? produit.code_balance : produit.code_barre}
                      </code>
                    </div>
                    {type !== 'vrac' && produit.date_expiration && (
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Expiration:</span>
                        <span className="text-gray-900">{produit.date_expiration}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section Stock */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Disponible:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        (type === 'vrac' && produit.stock > 10) || 
                        (type !== 'vrac' && produit.stock > 20) 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {type === 'vrac' ? `${produit.stock} kg` : `${produit.stock} unités`}
                      </span>
                    </div>
                    {type !== 'vrac' && produit.nbre_pcs_palette && (
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Par palette:</span>
                        <span className="text-gray-900">{produit.nbre_pcs_palette} unités</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Section Prix */}
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Prix</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Vente:</span>
                      <span className="text-gray-900">{produit.prix_vente?.toFixed(2)} €</span>
                    </div>
                    {produit.prix_vente_gros && (
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Vente en gros:</span>
                        <span className="text-gray-900">{produit.prix_vente_gros?.toFixed(2)} €</span>
                      </div>
                    )}
                    {produit.prix_achat && (
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Achat:</span>
                        <span className="text-gray-900">{produit.prix_achat?.toFixed(2)} €</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section Codes-barres */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Codes-barres</h2>
                  <div className="space-y-3">
                    <td className="px-6 py-4 text-gray-500">
  <div className="space-y-1">
    {produit.type === 'vrac' ? (
      produit.code_barre_sortie ? (
        produit.code_barre_sortie.split(',').map((code, index) => (
          <div key={index} className="flex items-center gap-2">
            <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
              {code.trim()}
            </code>
            <button
              onClick={() => printBarcode(code.trim())}
              className="text-green-500 hover:text-green-700"
              title="Imprimer ce code"
            >
              <FiPrinter className="h-4 w-4" />
            </button>
          </div>
        ))
      ) : (
        <code className="bg-gray-100 px-2 py-1 rounded text-sm block">
          Aucun code sortie
        </code>
      )
    ) : (
      produit.code_barre && (
        <div className="flex items-center gap-2">
          <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
            {produit.code_barre}
          </code>
          <button
            onClick={() => printBarcode(produit.code_barre)}
            className="text-green-500 hover:text-green-700"
            title="Imprimer ce code"
          >
            <FiPrinter className="h-4 w-4" />
          </button>
        </div>
      )
    )}
    {produit.code_barre_palette && (
      <div className="flex items-center gap-2">
        <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
          Palette: {produit.code_barre_palette}
        </code>
        <button
          onClick={() => printBarcode(produit.code_barre_palette)}
          className="text-green-500 hover:text-green-700"
          title="Imprimer ce code"
        >
          <FiPrinter className="h-4 w-4" />
        </button>
      </div>
    )}
  </div>
</td>
<td className="px-6 py-4 whitespace-nowrap">
  <button
    onClick={() => router.push(`/stock/${produit.type}/${produit.id}`)}
    className="text-blue-500 hover:text-blue-700"
    title="Modifier"
  >
    <FiEdit className="h-5 w-5" />
  </button>
</td>
                    
                    
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}