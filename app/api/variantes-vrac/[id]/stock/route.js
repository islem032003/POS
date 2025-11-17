import DB from '@/lib/db';

export async function PUT(request, { params }) {
  const db = new DB();
  try {
    const { id } = params;
    const { stock } = await request.json();

    await db.run(
      'UPDATE variantes_vrac SET stock = ? WHERE id = ?',
      [stock, id]
    );

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  } finally {
    db.close();
  }
}