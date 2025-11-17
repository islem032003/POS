export async function printBarcodes({ codes, productName, portionSize, price }) {
  try {
    // Configuration pour l'impression
    const printContent = codes.map(code => `
      <div style="page-break-after: always;">
        <h2>${productName}</h2>
        <p>Portion: ${portionSize}kg - Prix: ${price.toFixed(2)}€</p>
        <svg id="barcode-${code}"></svg>
        <p>${code}</p>
      </div>
    `).join('');

    // Chargement dynamique de JsBarcode
    const JsBarcode = (await import('jsbarcode')).default;
    
    // Création d'une fenêtre d'impression
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Impression Codes-barres</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <style>
            @page { size: auto; margin: 5mm; }
            body { font-family: Arial; text-align: center; }
            svg { margin: 10px; }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            ${codes.map(code => `
              JsBarcode("#barcode-${code}", "${code}", {
                format: "CODE128",
                lineColor: "#000",
                width: 2,
                height: 50,
                displayValue: true
              });
            `).join('')}
            setTimeout(() => {
              window.print();
              window.close();
            }, 500);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();

  } catch (error) {
    console.error("Erreur d'impression:", error);
    throw error;
  }
}