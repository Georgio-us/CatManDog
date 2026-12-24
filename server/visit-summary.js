// One row per Madrid calendar day and bounded source. Never archive identifiers or paths.
const today = "(now() AT TIME ZONE 'Europe/Madrid')::date";
const daily = `SELECT (v.created_at AT TIME ZONE 'Europe/Madrid')::date AS day, v.source,
  count(*)::int AS visits, count(t.id)::int AS detailed,
  count(*) FILTER (WHERE a.cart)::int AS carts,
  count(*) FILTER (WHERE a.checkout)::int AS checkouts,
  count(*) FILTER (WHERE a.payment)::int AS payments,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM visit_orders m JOIN orders o ON o.id=m.order_id
    WHERE m.timeline_id=t.id AND o.payment_status='paid' AND NOT o.is_test AND o.status!='cancelled'))::int AS paid
  FROM site_visit_events v LEFT JOIN visit_timelines t USING(visit_id)
  LEFT JOIN LATERAL (SELECT bool_or(action='add_to_cart') cart,
    bool_or(action='begin_checkout') checkout,bool_or(action='add_payment_info') payment
    FROM visit_actions WHERE timeline_id=t.id) a ON true
  WHERE v.created_at >= ((${today}-29)::timestamp AT TIME ZONE 'Europe/Madrid')
  GROUP BY 1,2`;

export async function archiveVisits(db) {
  // Replace complete cohorts, including deletions on consent withdrawal. Freeze before partial expiry.
  await db.query(`DELETE FROM visit_daily WHERE day < ${today}-89`);
  await db.query(`WITH fresh AS (${daily}), removed AS (
    DELETE FROM visit_daily d WHERE day >= ${today}-29
    AND NOT EXISTS (SELECT 1 FROM fresh f WHERE f.day=d.day AND f.source=d.source))
    INSERT INTO visit_daily(day,source,visits,detailed,carts,checkouts,payments,paid)
    SELECT * FROM fresh ON CONFLICT(day,source) DO UPDATE SET
    visits=excluded.visits,detailed=excluded.detailed,carts=excluded.carts,
    checkouts=excluded.checkouts,payments=excluded.payments,paid=excluded.paid`);
}

export async function visitSummary(db) {
  const {rows}=await db.query(`WITH cohorts AS (
    SELECT day,source,visits,detailed,carts,checkouts,payments,paid FROM visit_daily
    WHERE day BETWEEN ${today}-89 AND ${today}-30 UNION ALL ${daily})
    SELECT source,to_char(min(day),'DD.MM.YYYY') AS since,sum(visits)::int AS visits,
    sum(detailed)::int AS detailed,sum(carts)::int AS carts,sum(checkouts)::int AS checkouts,
    sum(payments)::int AS payments,sum(paid)::int AS paid FROM cohorts
    GROUP BY ROLLUP(source) HAVING count(*)>0 ORDER BY source NULLS FIRST`);
  return rows;
}
