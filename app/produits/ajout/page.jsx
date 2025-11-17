'use client';
import { FiShoppingBag, FiPackage, FiEdit, FiSave, FiX } from 'react-icons/fi';
import { useState } from 'react';
import AddVracProduct from './AddVracProduct';
import AddEmballesProduct from './AddEmballesProduct.js';
import AddVracVariant from './AddVracVariant';
import AddEmballesVariant from './AddEmballesVariant';
import { FiFileText } from 'react-icons/fi';
import AddFacture from './AddFacture';

export default function AddProductPage() {
  const [activeComponent, setActiveComponent] = useState(null);

  const renderComponent = () => {
    switch(activeComponent) {
      case 'vrac':
        return <AddVracProduct />;
      case 'emballes':
        return <AddEmballesProduct />;
      case 'variant-vrac':
        return <AddVracVariant />;
      case 'variant-emballes':
        return <AddEmballesVariant />;
        case 'facture':
        return <AddFacture />;
      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-600">
              Sélectionnez une option d'ajout
            </h2>
          </div>
        );
    }
  };

  return (
   <div className="container mx-auto pl-10 pr-5 ml-60">

      <h1 className="text-3xl font-bold mb-8 text-center text-green-700">
        🛍️ Ajouter un Produit
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
          onClick={() => setActiveComponent('vrac')}
          className="flex flex-col items-center justify-center p-6 bg-green-50 rounded-xl shadow hover:bg-green-100 transition"
        >
          <FiShoppingBag className="h-10 w-10 text-green-500 mb-2" />
          <span className="font-medium">Ajouter Produit Vrac</span>
        </button>

        <button
          onClick={() => setActiveComponent('emballes')}
          className="flex flex-col items-center justify-center p-6 bg-blue-50 rounded-xl shadow hover:bg-blue-100 transition"
        >
          <FiPackage className="h-10 w-10 text-blue-500 mb-2" />
          <span className="font-medium">Ajouter Produit Emballé</span>
        </button>

        <button
          onClick={() => setActiveComponent('variant-vrac')}
          className="flex flex-col items-center justify-center p-6 bg-yellow-50 rounded-xl shadow hover:bg-yellow-100 transition"
        >
          <FiShoppingBag className="h-10 w-10 text-yellow-500 mb-2" />
          <span className="font-medium">Ajouter Variante Vrac</span>
        </button>

        <button
          onClick={() => setActiveComponent('variant-emballes')}
          className="flex flex-col items-center justify-center p-6 bg-purple-50 rounded-xl shadow hover:bg-purple-100 transition"
        >
          <FiPackage className="h-10 w-10 text-purple-500 mb-2" />
          <span className="font-medium">Ajouter Variante Emballée</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {/* Boutons existants... */}
        <button
          onClick={() => setActiveComponent('facture')}
          className="flex flex-col items-center justify-center p-6 bg-red-50 rounded-xl shadow hover:bg-red-100 transition"
        >
          <FiFileText className="h-10 w-10 text-red-500 mb-2" />
          <span className="font-medium">Ajouter Facture</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        {renderComponent()}
      </div>

      
    </div>
  );
}