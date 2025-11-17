"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FiShoppingBag,
  FiSave,
  FiCamera,
  FiStopCircle,
  FiPlus,
  FiMinus,
} from "react-icons/fi";
import BarcodeScannerComponent from "react-qr-barcode-scanner";

export default function AddVracVariant() {
  const [formData, setFormData] = useState({
    produit_id: "",
    type: "",
    prix_vente: "",
    stock: "",
    code_balance: "",
    prix_achat: "",
    prix_vente_gros: "",
    code_barre_sortie: null,
  });
  const [produits, setProduits] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generateCodes, setGenerateCodes] = useState(false);
  const [portionSize, setPortionSize] = useState(2);
  const [numberOfCodes, setNumberOfCodes] = useState(1);
  const audioRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/produits/vrac")
      .then((res) => res.json())
      .then((data) => setProduits(data));

    audioRef.current = new Audio("/bip.mp3");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedProduct = produits.find(
        (p) => p.nom === formData.produit_nom
      );

      const res = await fetch("/api/produits/vrac/variantes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          produit_id: selectedProduct?.id,
          prix_vente: parseFloat(formData.prix_vente),
          prix_vente_gros: formData.prix_vente_gros
            ? parseFloat(formData.prix_vente_gros)
            : null,
          prix_achat: formData.prix_achat
            ? parseFloat(formData.prix_achat)
            : null,
          stock: parseFloat(formData.stock),
          generateCodes,
          portionSize,
        }),
      });

      const response = await res.json();
      if (res.ok) {
        alert("Nouvelle variante vrac ajoutée avec succès! ✅✅✅");
        router.push("/produits/ajout");
      } else {
        alert(response.error || "Erreur lors de l'ajout");
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleScan = (result) => {
    if (result) {
      setFormData((prev) => ({ ...prev, code_balance: result.text }));
      setShowScanner(false);
      audioRef.current.play().catch(() => {});
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      audioRef.current.play().catch(() => {});
    }
  };

  const calculateNumberOfCodes = () => {
    if (formData.stock && portionSize) {
      const calculated = Math.floor(parseFloat(formData.stock) / portionSize);
      setNumberOfCodes(calculated > 0 ? calculated : 1);
    }
  };

  useEffect(() => {
    calculateNumberOfCodes();
  }, [formData.stock, portionSize]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <FiShoppingBag className="mr-2 text-yellow-500" />
        Nouvelle Variante Vrac
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Produit */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Produit</label>
          <input
            list="produits-list"
            name="produit_nom"
            value={formData.produit_nom || ""}
            onChange={handleChange}
            placeholder="Rechercher un produit..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <datalist id="produits-list">
            {produits.map((produit) => (
              <option key={produit.id} value={produit.nom} />
            ))}
          </datalist>
        </div>

        {/* Autres champs */}
        {["type", "prix_vente", "stock", "code_balance", "prix_achat", "prix_vente_gros"].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700">
              {field.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </label>
            <input
              type={field.includes("prix") || field === "stock" ? "number" : "text"}
              name={field}
              value={formData[field] || ""}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
        ))}

        {/* Génération de codes-barres */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center mb-2">
            <input
              type="checkbox"
              id="generateCodes"
              checked={generateCodes}
              onChange={(e) => setGenerateCodes(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="generateCodes" className="font-medium">
              Générer des codes-barres pour des portions
            </label>
          </div>

          {generateCodes && (
            <div className="pl-6">
              <label className="block text-sm font-medium text-gray-700">
                Taille de portion (kg)
              </label>
              <input
                type="number"
                value={portionSize}
                onChange={(e) => setPortionSize(Math.max(0.1, parseFloat(e.target.value)))}
                step="0.1"
                className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-yellow-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                {numberOfCodes} portions de {portionSize}kg (total: {(
                  numberOfCodes * portionSize
                ).toFixed(1)}kg)
              </p>
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition disabled:bg-yellow-300"
          >
            <FiSave className="mr-2" />
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>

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
            <div className="border-4 border-yellow-400 rounded-lg overflow-hidden">
              <BarcodeScannerComponent
                width={500}
                height={300}
                onUpdate={(err, result) => {
                  if (result) handleScan(result);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
