import { validCartId } from './cart-activity.js';

const platforms = new Set(['instagram', 'facebook', 'tiktok', 'youtube', 'pinterest', 'telegram']);
const sources = new Set(['direct', 'internal', 'search', 'social', 'other']);

export function visitAttribution(body) {
  const platform = platforms.has(body?.platform) ? body.platform : null;
  return platform || (sources.has(body?.source) ? body.source : 'unknown');
}

export function visitCampaign(body) {
  return body?.platform === 'telegram' && /^(?:tg-vlc-0[1-5]|tg-es-01)-w1$/.test(body?.campaignId || '')
    ? body.campaignId : null;
}

export async function recordSiteVisit(db, body) {
  if (!validCartId(body?.cartId) || !validCartId(body?.visitId)) return null;
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    // Serialize visitor numbering and daily totals across concurrent requests.
    await client.query('SELECT pg_advisory_xact_lock(1043327)');
    const duplicate = await client.query('SELECT 1 FROM site_visit_events WHERE visit_id=$1', [body.visitId]);
    if (duplicate.rows.length) { await client.query('COMMIT'); return null; }
    const source = visitAttribution(body);
    // A Telegram in-app browser can reload an internal page with fresh tab storage.
    // Do not call rapid internal navigation a new visit, even when its visit_id changed.
    if (source === 'internal') {
      const recent = await client.query(`SELECT 1 FROM site_visit_events
        WHERE cart_id=$1 AND created_at >= now() - interval '10 minutes' LIMIT 1`, [body.cartId]);
      if (recent.rows.length) { await client.query('COMMIT'); return null; }
    }
    const campaignId = visitCampaign(body);
    const visitor = await client.query(`INSERT INTO site_visitors(cart_id) VALUES($1)
      ON CONFLICT(cart_id) DO UPDATE SET visit_count=site_visitors.visit_count+1,last_seen_at=now()
      RETURNING visitor_number,visit_count`, [body.cartId]);
    await client.query(`INSERT INTO site_visit_events(visit_id,cart_id,source,campaign_id) VALUES($1,$2,$3,$4)`,
      [body.visitId, body.cartId, source, campaignId]);
    const totals = await client.query(`SELECT count(*)::integer AS visits_today,
      count(DISTINCT cart_id)::integer AS visitors_today,
      count(*) FILTER (WHERE source='instagram')::integer AS instagram_today,
      count(*) FILTER (WHERE source='telegram')::integer AS telegram_today,
      count(*) FILTER (WHERE source='search')::integer AS search_today,
      count(*) FILTER (WHERE source='direct')::integer AS direct_today
      FROM site_visit_events
      WHERE created_at >= (date_trunc('day',now() AT TIME ZONE 'Europe/Madrid') AT TIME ZONE 'Europe/Madrid')`);
    await client.query('COMMIT');
    return { source, campaignId, visitorNumber: Number(visitor.rows[0].visitor_number),
      visitCount: visitor.rows[0].visit_count, ...totals.rows[0] };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export async function deleteSiteVisitor(db, cartId) {
  if (!validCartId(cartId)) return false;
  const result = await db.query('DELETE FROM site_visitors WHERE cart_id=$1', [cartId]);
  return result.rowCount > 0;
}

export async function orderVisitAttribution(db, orderId) {
  const knownSources = [...platforms, 'direct', 'search', 'social', 'other'];
  const { rows: [row] } = await db.query(`WITH target AS (
      SELECT o.id,o.cart_session_id,o.created_at FROM orders o WHERE o.id=$1 AND o.is_test=false
    ) SELECT history.visit_count,history.first_source,
      history.last_source,history.campaign_id
    FROM target o LEFT JOIN observed_carts c ON c.id=o.cart_session_id
    LEFT JOIN LATERAL (
      SELECT count(*)::integer AS visit_count,
        (array_agg(v.source ORDER BY v.created_at,v.visit_id) FILTER (WHERE v.source=ANY($2::text[])))[1] AS first_source,
        (array_agg(v.source ORDER BY v.created_at DESC,v.visit_id DESC) FILTER (WHERE v.source=ANY($2::text[])))[1] AS last_source,
        (array_agg(v.campaign_id ORDER BY v.created_at DESC,v.visit_id DESC)
          FILTER (WHERE v.source='telegram' AND v.campaign_id IS NOT NULL))[1] AS campaign_id
      FROM site_visit_events v WHERE v.cart_id=c.id AND v.created_at<o.created_at
        AND v.created_at>=greatest(o.created_at-interval '7 days',now()-interval '30 days')
        AND v.created_at>coalesce((SELECT max(previous.created_at) FROM orders previous
          WHERE previous.cart_session_id=c.id AND previous.created_at<o.created_at
          AND previous.payment_status IN ('paid','refunded') AND previous.is_test=false),'-infinity'::timestamptz)
    ) history ON true`, [orderId,knownSources]);
  if (!row) throw Object.assign(new Error('Заказ не найден'), { status: 404 });
  return {
    visitCount: row.visit_count, firstSource: row.first_source, lastSource: row.last_source,
    campaignId: visitCampaign({ platform: 'telegram', campaignId: row.campaign_id })
  };
}
