import DB from '@/lib/db';

export async function GET() {
  const db = new DB();
  try {
    const fournisseurs = await db.all('SELECT * FROM fournisseur');
    return Response.json(fournisseurs);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}