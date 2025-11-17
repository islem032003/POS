import DB from '@/lib/db';

export async function GET(request) {
  const db = new DB();
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // 1. Statistiques de ventes (incluant les tickets non payés)
    const salesStats = await db.all(`
      SELECT 
        date_ticket as date,
        COUNT(*) as ticket_count,
        SUM(CASE WHEN pret = 0 THEN montant ELSE 0 END) as paid_amount,
        SUM(CASE WHEN pret = 1 THEN montant ELSE 0 END) as credit_amount,
        SUM(montant) as total_amount,
        COUNT(CASE WHEN pret = 1 THEN 1 END) as credit_count
      FROM tickets
      ${startDate && endDate ? 'WHERE date_ticket BETWEEN ? AND ?' : ''}
      GROUP BY date_ticket
      ORDER BY date_ticket
    `, startDate && endDate ? [startDate, endDate] : []);

    // 2. Statistiques de stocks
    const stockStats = {
      emballes: await db.all(`
        SELECT 
          p.nom as produit,
          SUM(e.stock) as total_stock,
          SUM(e.stock * e.prix_achat) as stock_value
        FROM variantes_emballees e
        JOIN produits_emballes p ON e.produit_id = p.id
        GROUP BY p.nom
      `),
      vrac: await db.all(`
        SELECT 
          p.nom as produit,
          SUM(v.stock) as total_stock,
          SUM(v.stock * v.prix_achat) as stock_value
        FROM variantes_vrac v
        JOIN produits_vrac p ON v.produit_id = p.id
        GROUP BY p.nom
      `)
    };

    // 3. Statistiques de bénéfices (excluant les tickets non payés)
    const profitStats = await db.all(`
      SELECT 
        t.date_ticket as date,
        SUM(CASE WHEN t.pret = 0 THEN t.montant ELSE 0 END) as revenue,
        SUM(
          CASE WHEN t.pret = 0 THEN 
            COALESCE(
              (SELECT SUM(tve.quantite * ve.prix_achat) 
               FROM ticket_variantes_emballees tve
               JOIN variantes_emballees ve ON tve.variante_emballee_id = ve.id
               WHERE tve.ticket_id = t.id), 0) +
            COALESCE(
              (SELECT SUM(tvv.quantite * vv.prix_achat) 
               FROM ticket_variantes_vrac tvv
               JOIN variantes_vrac vv ON tvv.variante_vrac_id = vv.id
               WHERE tvv.ticket_id = t.id), 0)
          ELSE 0 END
        ) as cost,
        SUM(CASE WHEN t.pret = 0 THEN t.montant ELSE 0 END) - SUM(
          CASE WHEN t.pret = 0 THEN 
            COALESCE(
              (SELECT SUM(tve.quantite * ve.prix_achat) 
               FROM ticket_variantes_emballees tve
               JOIN variantes_emballees ve ON tve.variante_emballee_id = ve.id
               WHERE tve.ticket_id = t.id), 0) +
            COALESCE(
              (SELECT SUM(tvv.quantite * vv.prix_achat) 
               FROM ticket_variantes_vrac tvv
               JOIN variantes_vrac vv ON tvv.variante_vrac_id = vv.id
               WHERE tvv.ticket_id = t.id), 0)
          ELSE 0 END
        ) as profit
      FROM tickets t
      ${startDate && endDate ? 'WHERE t.date_ticket BETWEEN ? AND ?' : ''}
      GROUP BY t.date_ticket
      ORDER BY t.date_ticket
    `, startDate && endDate ? [startDate, endDate] : []);

    // 4. Totaux généraux
    const totals = {
      revenue: profitStats.reduce((sum, item) => sum + item.revenue, 0),
      cost: profitStats.reduce((sum, item) => sum + item.cost, 0),
      profit: profitStats.reduce((sum, item) => sum + item.profit, 0),
      credit: salesStats.reduce((sum, item) => sum + item.credit_amount, 0),
      paid: salesStats.reduce((sum, item) => sum + item.paid_amount, 0),
      total_tickets: salesStats.reduce((sum, item) => sum + item.ticket_count, 0),
      credit_tickets: salesStats.reduce((sum, item) => sum + item.credit_count, 0)
    };

    return Response.json({
      sales: salesStats,
      stock: stockStats,
      profit: profitStats,
      totals
    });

  } catch (error) {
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