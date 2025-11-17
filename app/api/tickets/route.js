import DB from '@/lib/db';

export async function GET(request) {
  const db = new DB();
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');

    if (action === 'dernier-num') {
      const result = await db.get('SELECT MAX(num) as num FROM tickets');
      return Response.json({ num: result?.num || 0 });
    }

    if (action === 'aujourdhui') {
      const today = new Date().toISOString().split('T')[0];
      const result = await db.all(
        'SELECT * FROM tickets WHERE date_ticket = ? ORDER BY num DESC',
        [today]
      );
      return Response.json(result);
    }

    // Récupérer tous les tickets par défaut
    const tickets = await db.all('SELECT * FROM tickets ORDER BY num DESC');
    return Response.json(tickets);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}

export async function POST(request) {
  const db = new DB();
  try {
    const { num, montant, pret, client_id } = await request.json();

    console.log('Avant insertion:', { num, montant, pret, client_id });

    const result = await db.run(
      'INSERT INTO tickets (num, montant, pret, date_ticket, client_id) VALUES (?, ?, ?, ?, ?)',
      [
        num, 
        montant, 
        pret ? 1 : 0, 
        new Date().toISOString().split('T')[0], 
        client_id || null
      ]
    );

    console.log('Après insertion:', { id: result.lastInsertRowid });

    return Response.json({ 
      id: result.lastInsertRowid,
      num,
      montant,
      pret,
      client_id: client_id || null
    });
  } catch (error) {
    console.error('Erreur lors de la création du ticket:', error);
    return Response.json(
      { 
        error: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }, 
      { status: 500 }
    );
  } finally {
    db.close();
  }
}