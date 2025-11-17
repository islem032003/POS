// app/api/tickets/dernier-num/route.js
import DB from '@/lib/db';

export async function GET() {
  const db = new DB();
  try {
    const today = new Date().toISOString().split('T')[0];
    const result = db.get(
      `SELECT MAX(num) as num FROM tickets WHERE date(date_ticket) = date(?)`,
      [today]
    );
    return Response.json({ num: result?.num || 0 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}