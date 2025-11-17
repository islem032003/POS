import DB from '@/lib/db';

export async function GET(request, { params }) {
  const { type, id } = params;
  const db = new DB();

  try {
    let produit;
    if (type === 'vrac') {
      produit = db.get(`
        SELECT v.*, p.nom as produit_nom 
        FROM variantes_vrac v
        JOIN produits_vrac p ON v.produit_id = p.id
        WHERE v.id = ?
      `, [id]);
    } else {
      produit = db.get(`
        SELECT e.*, p.nom as produit_nom 
        FROM variantes_emballees e
        JOIN produits_emballes p ON e.produit_id = p.id
        WHERE e.id = ?
      `, [id]);
    }

    if (!produit) {
      return Response.json({ error: 'Produit non trouvé' }, { status: 404 });
    }

    return Response.json({ ...produit, type });
  } catch (error) {
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}

export async function PUT(request, { params }) {
  const { type, id } = params;
  const db = new DB();

  try {
    const data = await request.json();
    
    if (type === 'vrac') {
      await db.run(`
        UPDATE variantes_vrac
        SET 
          type = ?,
          prix_vente = ?,
          stock = ?,
          code_balance = ?,
          prix_achat = ?,
          prix_vente_gros = ?,
          code_barre_sortie = ?
        WHERE id = ?
      `, [
        data.type || null,
        parseFloat(data.prix_vente),
        parseFloat(data.stock),
        data.code_balance || null,
        data.prix_achat || null,
        data.prix_vente_gros || null,
        data.code_barre_sortie || null,
        id
      ]);
    } else {
      await db.run(`
        UPDATE variantes_emballees
        SET 
          gout = ?,
          prix_vente = ?,
          stock = ?,
          code_barre = ?,
          date_expiration = ?,
          prix_achat = ?,
          prix_vente_gros = ?,
          code_barre_palette = ?,
          nbre_pcs_palette = ?
        WHERE id = ?
      `, [
        data.gout || null,
        parseFloat(data.prix_vente),
        parseInt(data.stock),
        data.code_barre,
        data.date_expiration || null,
        data.prix_achat || null,
        data.prix_vente_gros || null,
        data.code_barre_palette || null,
        data.nbre_pcs_palette || null,
        id
      ]);
    }

    // Re-fetch the updated product
    let updatedProduit;
    if (type === 'vrac') {
      updatedProduit = await db.get(`
        SELECT v.*, p.nom as produit_nom 
        FROM variantes_vrac v
        JOIN produits_vrac p ON v.produit_id = p.id
        WHERE v.id = ?
      `, [id]);
    } else {
      updatedProduit = await db.get(`
        SELECT e.*, p.nom as produit_nom 
        FROM variantes_emballees e
        JOIN produits_emballes p ON e.produit_id = p.id
        WHERE e.id = ?
      `, [id]);
    }

    if (!updatedProduit) {
      return Response.json({ error: 'Produit non trouvé après mise à jour' }, { status: 404 });
    }

    return Response.json({ ...updatedProduit, type });
  } catch (error) {
    console.error('Database error:', error);
    return Response.json(
      { 
        error: 'Database error',
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  } finally {
    await db.close();
  }
}

export async function DELETE(request, { params }) {
  const { type, id } = params;
  const db = new DB();

  try {
    if (type === 'vrac') {
      db.run('DELETE FROM variantes_vrac WHERE id = ?', [id]);
    } else {
      db.run('DELETE FROM variantes_emballees WHERE id = ?', [id]);
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}