import DB from '@/lib/db';
import { generateBarcode } from '@/lib/barcodeUtils';

export async function POST(request) {
  const db = new DB();
  try {
    const data = await request.json();
    
    // Validation des champs obligatoires
    if (!data.produit_id || !data.prix_vente || data.stock === undefined || !data.code_balance) {
      return Response.json(
        { error: 'produit_id, prix_vente, stock et code_balance sont requis' },
        { status: 400 }
      );
    }

    // Génération des codes-barres si demandé
    let codesBarresSortie = null;
    if (data.generateCodes && data.portionSize) {
      const numberOfCodes = Math.floor(data.stock / data.portionSize);
      codesBarresSortie = Array.from({ length: numberOfCodes }, () => 
        generateBarcode(data.code_balance)
      ).join(',');
    }

    const result = db.run(
      `INSERT INTO variantes_vrac (
        produit_id, type, prix_vente, stock, code_balance,
        prix_achat, prix_vente_gros, code_barre_sortie
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.produit_id,
        data.type || 'vrac',
        data.prix_vente,
        data.stock,
        data.code_balance,
        data.prix_achat || null,
        data.prix_vente_gros || null,
        codesBarresSortie
      ]
    );

    return Response.json({ 
      success: true, 
      id: result.lastInsertRowid,
      codesBarres: codesBarresSortie ? codesBarresSortie.split(',') : null,
      message: 'Variante vrac ajoutée avec succès' + 
        (codesBarresSortie ? ` avec ${codesBarresSortie.split(',').length} codes-barres générés` : '')
    });
  } catch (error) {
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}