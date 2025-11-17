import DB from '@/lib/db';

export async function POST(request) {
  const db = new DB();
  try {
    const items = await request.json();
    
    for (const item of items) {
      await db.run(
        'INSERT INTO bon_entrer_variantes_emballees (bon_entrer_id, variante_emballee_id, quantite, prix_achat) VALUES (?, ?, ?, ?)',
        [item.bon_entrer_id, item.variante_emballee_id, item.quantite, item.prix_achat]
      );
      
      // Mettre à jour le stock
      await db.run(
        'UPDATE variantes_emballees SET stock = stock + ? WHERE id = ?',
        [item.quantite, item.variante_emballee_id]
      );
    }
    
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}