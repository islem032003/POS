'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPackage, FiSave } from 'react-icons/fi';

export default function AddEmballesProduct() {
  const [nom, setNom] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/produits/emballes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nom }),
      });

      if (res.ok) {
        alert('Produit emballé ajouté avec succès! ✅✅✅');
        router.push('/produits/ajout');
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      alert('Erreur lors de l\'ajout du produit. Veuillez réessayer.❌❌❌');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <FiPackage className="mr-2 text-blue-500" />
        Nouveau Produit Emballé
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
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:bg-blue-300"
          >
            <FiSave className="mr-2" />
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
}