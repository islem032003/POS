import DB from '@/lib/db';

export async function GET() {
  const db = new DB();
  try {
    const produits = db.all('SELECT id, nom FROM produits_emballes');
    return Response.json(produits);
  } catch (error) {
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}

export async function POST(request) {
  const db = new DB();
  try {
    const data = await request.json();
    
    const result = db.run(
      'INSERT INTO produits_emballes (nom) VALUES (?)',
      [data.nom]
    );

    return Response.json({ 
      success: true, 
      id: result.lastInsertRowid,
      message: 'Produit emballé ajouté avec succès'
    });
  } catch (error) {
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}