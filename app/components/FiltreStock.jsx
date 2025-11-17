'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { FiCamera, FiRefreshCw } from 'react-icons/fi';

export default function FiltreStock({ onScan }) {
  const [scanning, setScanning] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const readerRef = useRef(null);
  const html5QrRef = useRef(null);

  const audioRef = useRef(null);

  const startScanner = async () => {
    setNotFound(false);
    const qrRegionId = 'reader';
    if (!Html5Qrcode.getCameras) return;

    try {
      const devices = await Html5Qrcode.getCameras();
      if (devices.length === 0) {
        alert('Aucune caméra trouvée.');
        return;
      }

      const html5Qr = new Html5Qrcode(qrRegionId);
      html5QrRef.current = html5Qr;

      await html5Qr.start(
        devices[0].id,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          html5Qr.stop();
          setScanning(false);
          playBeep();

          if (onScan) onScan(decodedText.trim());
        },
        (errorMsg) => {
          console.warn('Erreur scan :', errorMsg);
        }
      );

      setScanning(true);
    } catch (err) {
      console.error('Erreur webcam :', err);
    }
  };

  const stopScanner = async () => {
    if (html5QrRef.current) {
      await html5QrRef.current.stop();
      html5QrRef.current.clear();
      setScanning(false);
    }
  };

  const reset = () => {
    setNotFound(false);
    if (onScan) onScan(''); // Réinitialise recherche
  };

  const playBeep = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  return (
    <div className="mb-6">
      <audio ref={audioRef} src="/bib.mp3" preload="auto" />

      <div className="flex items-center gap-4">
        <button
          onClick={startScanner}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
        >
          <FiCamera /> Scanner via webcam
        </button>

        <button
          onClick={reset}
          className="flex items-center gap-2 bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition"
        >
          <FiRefreshCw /> Réinitialiser
        </button>
      </div>

      {/* Zone de caméra */}
      {scanning && (
        <div id="reader" className="mt-4 w-full max-w-md mx-auto border rounded overflow-hidden shadow" />
      )}

      {notFound && (
        <div className="text-red-600 mt-4 text-center">
          ❌ Produit non trouvé.
        </div>
      )}
    </div>
  );
}
