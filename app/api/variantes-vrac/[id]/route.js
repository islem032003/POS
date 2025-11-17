import DB from '@/lib/db';

export async function GET(request, { params }) {
  const db = new DB();
  try {
    const { id } = params;
    const result = await db.get(
      `SELECT vv.*, pv.nom as produit_nom 
       FROM variantes_vrac vv
       JOIN produits_vrac pv ON vv.produit_id = pv.id
       WHERE vv.id = ?`,
      [id]
    );

    if (!result) {
      return Response.json({ error: 'Produit non trouvé' }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}