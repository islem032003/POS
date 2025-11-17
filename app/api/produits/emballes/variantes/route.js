import DB from '@/lib/db';

export async function POST(request) {
  const db = new DB();
  try {
    const data = await request.json();
    
    // Validation des champs obligatoires
    if (!data.produit_id || !data.code_barre || !data.prix_vente) {
      return Response.json(
        { error: 'produit_id, code_barre et prix_vente sont requis' },
        { status: 400 }
      );
    }

    const result = db.run(
      `INSERT INTO variantes_emballees (
        produit_id, gout, code_barre, prix_vente, stock, 
        date_expiration, prix_vente_gros, prix_achat, 
        code_barre_palette, nbre_pcs_palette
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.produit_id,
        data.gout || null,
        data.code_barre,
        data.prix_vente,
        data.stock || 0,
        data.date_expiration || null,
        data.prix_vente_gros || null,
        data.prix_achat || null,
        data.code_barre_palette || null,
        data.nbre_pcs_palette || null
      ]
    );

    return Response.json({ 
      success: true, 
      id: result.lastInsertRowid,
      message: 'Variante emballée ajoutée avec succès'
    });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return Response.json(
        { error: 'Ce code barre existe déjà' },
        { status: 409 }
      );
    }
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}