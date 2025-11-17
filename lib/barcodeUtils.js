export function generateBarcode(baseCode) {
  const randomPart = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `VRAC-${baseCode}-${randomPart}`;
}

export function preparePrintContent(codes, productName, portionSize, price) {
  return codes.map(code => `
    <div style="page-break-after: always; text-align: center; padding: 10px;">
      <h3 style="margin: 5px 0; font-size: 14px;">${productName}</h3>
      <p style="margin: 5px 0; font-size: 12px;">${portionSize}kg - ${price.toFixed(2)}€</p>
      <svg id="barcode-${code}"></svg>
      <p style="margin: 5px 0; font-size: 10px;">${code}</p>
    </div>
  `).join('');
}