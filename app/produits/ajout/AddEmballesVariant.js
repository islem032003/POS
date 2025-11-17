'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FiPackage, FiSave, FiCamera, FiStopCircle } from 'react-icons/fi';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';

export default function AddEmballesVariant() {
  const [formData, setFormData] = useState({
    produit_id: '',
    produit_nom: '',
    gout: '',
    code_barre: '',
    prix_vente: '',
    stock: 0,
    date_expiration: '',
    prix_vente_gros: '',
    prix_achat: '',
    code_barre_palette: '',
    nbre_pcs_palette: ''
  });

  const [produits, setProduits] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [scanTarget, setScanTarget] = useState('');
  const [loading, setLoading] = useState(false);
  const audioRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/produits/emballes')
      .then(res => res.json())
      .then(data => setProduits(data));

    audioRef.current = new Audio('/bip.mp3');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const selectedProduit = produits.find(
      (p) => p.nom.toLowerCase() === formData.produit_nom.toLowerCase()
    );

    if (!selectedProduit) {
      alert("Produit non trouvé. Veuillez sélectionner un produit valide.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/produits/emballes/variantes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          produit_id: selectedProduit.id,
          prix_vente: parseFloat(formData.prix_vente),
          prix_vente_gros: formData.prix_vente_gros ? parseFloat(formData.prix_vente_gros) : null,
          prix_achat: formData.prix_achat ? parseFloat(formData.prix_achat) : null,
          stock: parseInt(formData.stock),
          nbre_pcs_palette: formData.nbre_pcs_palette ? parseInt(formData.nbre_pcs_palette) : null
        }),
      });

      if (res.ok) {
        alert('Nouvelle variante emballée ajoutée avec succès! ✅✅✅');
        router.push('/produits/ajout');
      }
    } catch (error) {
      alert('Erreur lors de l\'ajout de la variante. Veuillez réessayer.❌❌❌');
      console.error("Erreur lors de l'ajout:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleScan = (result) => {
    if (result) {
      setFormData(prev => ({ ...prev, [scanTarget]: result.text }));
      setShowScanner(false);
      audioRef.current.play().catch(e => console.log("Erreur de lecture audio:", e));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      audioRef.current.play().catch(e => console.log("Erreur de lecture audio:", e));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <FiPackage className="mr-2 text-purple-500" />
        Nouvelle Variante Emballée
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Produit</label>
          <input
            list="produits-list"
            name="produit_nom"
            value={formData.produit_nom}
            onChange={handleChange}
            placeholder="Rechercher un produit..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <datalist id="produits-list">
            {produits.map(produit => (
              <option key={produit.id} value={produit.nom} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Goût</label>
          <input
            type="text"
            name="gout"
            value={formData.gout}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Code barre *</label>
          <div className="relative">
            <input
              type="text"
              name="code_barre"
              value={formData.code_barre}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              required
              className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="button"
              onClick={() => {
                setScanTarget('code_barre');
                setShowScanner(true);
              }}
              className="absolute right-2 top-2 text-purple-500 hover:text-purple-700"
              title="Scanner le code barre"
            >
              <FiCamera className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix de vente (€) *</label>
          <input
            type="number"
            name="prix_vente"
            value={formData.prix_vente}
            onChange={handleChange}
            step="0.01"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stock (unités)</label>
          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date d'expiration</label>
          <input
            type="date"
            name="date_expiration"
            value={formData.date_expiration}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix de vente en gros (€)</label>
          <input
            type="number"
            name="prix_vente_gros"
            value={formData.prix_vente_gros}
            onChange={handleChange}
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix d'achat (€)</label>
          <input
            type="number"
            name="prix_achat"
            value={formData.prix_achat}
            onChange={handleChange}
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Code barre palette</label>
          <div className="relative">
            <input
              type="text"
              name="code_barre_palette"
              value={formData.code_barre_palette}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="button"
              onClick={() => {
                setScanTarget('code_barre_palette');
                setShowScanner(true);
              }}
              className="absolute right-2 top-2 text-purple-500 hover:text-purple-700"
              title="Scanner le code barre palette"
            >
              <FiCamera className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de pièces par palette</label>
          <input
            type="number"
            name="nbre_pcs_palette"
            value={formData.nbre_pcs_palette}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition disabled:bg-purple-300"
          >
            <FiSave className="mr-2" />
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>

      {showScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Scanner code barre</h2>
              <button
                onClick={() => setShowScanner(false)}
                className="text-red-500 hover:text-red-700"
              >
                <FiStopCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="border-4 border-purple-400 rounded-lg overflow-hidden">
              <BarcodeScannerComponent
                width={500}
                height={300}
                onUpdate={(err, result) => {
                  if (result) handleScan(result);
                }}
              />
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p>Placez le code-barres dans le cadre pour le scanner.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
