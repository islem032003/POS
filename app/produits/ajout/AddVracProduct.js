'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiShoppingBag, FiSave } from 'react-icons/fi';

export default function AddVracProduct() {
  const [nom, setNom] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/produits/vrac', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nom }),
      });

      if (res.ok) {
        alert('Produit vrac ajouté avec succès! ✅✅✅');
        router.push('/produits/ajout');
      }
    } catch (error) {
      alert('Erreur lors de l\'ajout du produit. Veuillez réessayer.❌❌❌');
      console.error("Erreur lors de l'ajout:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <FiShoppingBag className="mr-2 text-green-500" />
        Nouveau Produit Vrac
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nom du produit *
          </label>
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:bg-green-300"
          >
            <FiSave className="mr-2" />
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
}