import DB from '@/lib/db';

export async function POST(request) {
  const db = new DB();
  try {
    const { fournisseur_id, date_achat, montant } = await request.json();
    
    const result = await db.run(
      'INSERT INTO bon_entrer (fournisseur_id, date_achat, montant) VALUES (?, ?, ?)',
      [fournisseur_id, date_achat, montant]
    );
    
    return Response.json({ id: result.lastID });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}