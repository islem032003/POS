// app/api/variantes-emballees/[id]/stock/route.js
import DB from '@/lib/db';

export async function PUT(request, { params }) {
  const db = new DB();
  try {
    const { stock } = await request.json();
    
    db.run(
      'UPDATE variantes_emballees SET stock = ? WHERE id = ?',
      [stock, params.id]
    );
    
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}