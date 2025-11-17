import DB from '@/lib/db';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const search = searchParams.get('search');
  
  const db = new DB();

  try {
    let query = `
      SELECT 
        h.*,
        u.nom as user_nom
      FROM historique h
      LEFT JOIN user u ON h.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    // Filtrage par type
    if (type && type !== 'all') {
      query += ' AND h.action_type = ?';
      params.push(type);
    }

    // Filtrage par date
    if (start) {
      query += ' AND h.timestamp >= ?';
      params.push(new Date(start).toISOString());
    }

    if (end) {
      query += ' AND h.timestamp <= ?';
      params.push(new Date(end).toISOString());
    }

    // Recherche textuelle
    if (search) {
      query += ' AND (h.description LIKE ? OR u.nom LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Tri par date décroissante
    query += ' ORDER BY h.timestamp DESC LIMIT 500';

    const historique = await db.all(query, params);
    return Response.json(historique);
  } catch (error) {
    console.error('Database error:', error);
    return Response.json(
      { error: 'Database error', details: error.message },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}