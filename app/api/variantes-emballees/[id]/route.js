import DB from '@/lib/db';

export async function GET(request, { params }) {
  const db = new DB();
  try {
    const { id } = params;
    const result = await db.get(
      `SELECT ve.*, pe.nom as produit_nom 
       FROM variantes_emballees ve
       JOIN produits_emballes pe ON ve.produit_id = pe.id
       WHERE ve.id = ?`,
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