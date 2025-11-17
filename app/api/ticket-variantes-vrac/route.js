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
      item.variante_vrac_id,
      item.quantite,
      item.prix_vente
    ]);

    await db.run(
      `INSERT INTO ticket_variantes_vrac 
       (ticket_id, variante_vrac_id, quantite, prix_vente) 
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
        `SELECT tvv.*, pv.nom as produit_nom
         FROM ticket_variantes_vrac tvv
         JOIN variantes_vrac vv ON tvv.variante_vrac_id = vv.id
         JOIN produits_vrac pv ON vv.produit_id = pv.id
         WHERE tvv.ticket_id = ?`,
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