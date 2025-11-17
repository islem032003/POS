import DB from '@/lib/db';

export async function POST(request) {
  const db = new DB();
  try {
    const data = await request.json();
    const items = Array.isArray(data) ? data : [data];

    // Préparer la requête batch
    const placeholders = items.map(() => '(?, ?, ?, ?)').join(',');
    const values = items.flatMap(item => [
      item.ticket_id,
      item.variante_emballee_id,
      item.quantite,
      item.prix_vente
    ]);

    await db.run(
      `INSERT INTO ticket_variantes_emballees 
       (ticket_id, variante_emballee_id, quantite, prix_vente) 
       VALUES ${placeholders}`,
      values
    );

    return Response.json({ success: true, count: items.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}

export async function GET(request) {
  const db = new DB();
  try {
    const url = new URL(request.url);
    const ticket_id = url.searchParams.get('ticket_id');

    if (ticket_id) {
      const result = await db.all(
        `SELECT tve.*, ve.gout, ve.code_barre, pe.nom as produit_nom
         FROM ticket_variantes_emballees tve
         JOIN variantes_emballees ve ON tve.variante_emballee_id = ve.id
         JOIN produits_emballes pe ON ve.produit_id = pe.id
         WHERE tve.ticket_id = ?`,
        [ticket_id]
      );
      return Response.json(result);
    }

    return Response.json([]);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}