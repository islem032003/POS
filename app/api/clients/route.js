import DB from '@/lib/db';

export async function GET(request) {
  const db = new DB();
  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get('search');

    let query = 'SELECT * FROM client';
    let params = [];

    if (searchTerm) {
      query += ' WHERE nom LIKE ? OR prenom LIKE ? OR telephone1 LIKE ?';
      params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];
    }

    query += ' ORDER BY nom, prenom';

    const clients = await db.all(query, params);
    return Response.json(clients);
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
    const { nom, prenom, telephone1, telephone2 } = await request.json();

    const result = await db.run(
      'INSERT INTO client (nom, prenom, telephone1, telephone2) VALUES (?, ?, ?, ?)',
      [nom, prenom, telephone1, telephone2 || null]
    );

    return Response.json({
      id: result.lastInsertRowid,
      nom,
      prenom,
      telephone1,
      telephone2
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}