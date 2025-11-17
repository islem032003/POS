import DB from '@/lib/db';

export async function GET() {
  const db = new DB();

  try {
    // Récupère les variantes vrac
    const vrac = await db.all(`
      SELECT 
        v.*, 
        p.nom as produit_nom,
        'vrac' as categorie
      FROM variantes_vrac v
      JOIN produits_vrac p ON v.produit_id = p.id
    `);

    // Récupère les variantes emballées
    const emballes = await db.all(`
      SELECT 
        e.*, 
        p.nom as produit_nom,
        'emballé' as categorie
      FROM variantes_emballees e
      JOIN produits_emballes p ON e.produit_id = p.id
    `);

    // Combine les résultats
    const produits = [...vrac, ...emballes];

    return Response.json(produits);
  } catch (error) {
    console.error('Erreur de base de données:', error);
    return Response.json(
      { 
        error: 'Database error', 
        details: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}