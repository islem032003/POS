// app/api/tickets/aujourdhui/route.js
import DB from '@/lib/db';

export async function GET() {
  const db = new DB();
  try {
    const today = new Date().toISOString().split('T')[0];
    const tickets = db.all(
      `SELECT * FROM tickets WHERE date(date_ticket) = date(?) ORDER BY id DESC`,
      [today]
    );
    return Response.json(tickets);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}