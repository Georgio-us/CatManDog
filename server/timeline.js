import { validCartId } from './cart-activity.js';
import { telegramVisitPage, publicVisitPath } from '../visit-routes.js';

const types = new Set(['heat','page','select_item','view_item','variant','favorite','unfavorite',
  'search','filter','more','add_to_cart','remove_from_cart','view_cart','begin_checkout',
  'add_shipping_info','add_payment_info','coupon','coupon_error','quantity','image','active','depth','contact']);
const filters = new Set(['pet','group','brand','offers','feature','price','foodType','maxPrice','reset','category','sort']);
function page(value) {
  if (typeof value !== 'string' || value.length>160 || !value.startsWith('/') || value.includes('?')) return '';
  const [path,hash] = value.split('#');
  return publicVisitPath(path,hash ? '#'+hash : '') === value ? value : '';
}
const pick = (list,key)=>list.includes(key)?key:'other';

export async function registerTimeline(db, body) {
  if (body?.timeline!==true || !validCartId(body.cartId) || !validCartId(body.visitId)) return null;
  const {rows} = await db.query(`INSERT INTO visit_timelines(visit_id,entry,language,device,browser)
    SELECT visit_id,$3,$4,$5,$6 FROM site_visit_events
    WHERE visit_id=$1 AND cart_id=$2 AND created_at>now()-interval '30 days'
    ON CONFLICT(visit_id) DO UPDATE SET visit_id=excluded.visit_id RETURNING id`,
    [body.visitId,body.cartId,page(body.page),pick(['es','ru','uk', 'en'],body.language),
      pick(['mobile','desktop','tablet'],body.device),pick(['Safari','Chrome','Edge','Firefox','Telegram','Instagram'],body.browser)]);
  return rows[0]?.id;
}

export function sanitizeAction(x) {
  if (!validCartId(x?.id) || !types.has(x.kind)) return null;
  if (x.kind==='heat') {
    if (!telegramVisitPage(x.page) || !Number.isInteger(x.qty) || x.qty<0 || x.qty>=240 ||
        !['header','hero','card','filters','footer','button','link','body'].includes(x.detail)) return null;
    return {id:x.id,kind:'heat',page:x.page,qty:x.qty,detail:x.detail,age:0};
  }
  const sku = typeof x.sku==='string' && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(x.sku) ? x.sku : null;
  const detail = x.kind==='filter' && filters.has(x.detail) ? x.detail :
    x.kind==='contact' && ['WhatsApp','Telegram','Телефон','Email'].includes(x.detail) ? x.detail : null;
  const qty = Number.isInteger(x.qty) && x.qty>=0 && x.qty<=(x.kind==='active'?30:9999) ? x.qty : null;
  return {id:x.id,kind:x.kind,page:page(x.page),sku,detail,qty,
    age:Number.isInteger(x.age) && x.age>=0 && x.age<=60000 ? x.age : 0};
}

export async function appendActions(db,body) {
  if (!validCartId(body?.cartId) || !validCartId(body.visitId) ||
      !Array.isArray(body.events) || !body.events.length || body.events.length>30) return false;
  const events=body.events.map(sanitizeAction).filter(Boolean);
  if (!events.length) return false;
  // Only known catalog identifiers survive. No text from inputs, referrers or page queries.
  await db.query(`WITH target AS (
    SELECT t.id FROM visit_timelines t JOIN site_visit_events v USING(visit_id)
    WHERE v.cart_id=$1 AND v.visit_id=$2 AND t.event_count<1500
      AND t.started_at>now()-interval '30 days' FOR UPDATE OF t
  ), added AS (
    INSERT INTO visit_actions(timeline_id,event_id,action,page,sku,detail,quantity,happened_at)
    SELECT t.id,e.id,e.kind,e.page,cv.id,e.detail,e.qty,now()-e.age*interval '1 millisecond'
    FROM target t CROSS JOIN jsonb_to_recordset($3::jsonb)
      AS e(id uuid,kind text,page text,sku text,detail text,qty integer,age integer)
    LEFT JOIN catalog_variants cv ON cv.id=e.sku
    ON CONFLICT(event_id) DO NOTHING RETURNING timeline_id,action,quantity
  ) UPDATE visit_timelines t SET updated_at=now(),event_count=event_count+a.n,
    active_seconds=least(active_seconds+a.seconds,greatest(0,ceil(extract(epoch from now()-started_at))::int))
    FROM (SELECT timeline_id,count(*)::int n,coalesce(sum(quantity) FILTER(WHERE action='active'),0)::int seconds
    FROM added GROUP BY timeline_id) a WHERE t.id=a.timeline_id`,[body.cartId,body.visitId,JSON.stringify(events)]);
  return true;
}

export async function listTimelines(db, params) {
  const id=params.get('id'), offset=Math.min(10000,Math.max(0,parseInt(params.get('offset'))||0));
  if (id && !validCartId(id)) return [];
  const {rows}=await db.query(`SELECT t.id,left(t.id::text,8) code,t.entry,t.language,t.device,t.browser,
    t.started_at,t.updated_at,t.active_seconds,s.visitor_number,v.source,v.campaign_id,
    a.events,a.actions,o.orders
    FROM visit_timelines t JOIN site_visit_events v USING(visit_id) JOIN site_visitors s USING(cart_id)
    LEFT JOIN LATERAL (SELECT count(*)::int actions,json_agg(json_build_object(
      'kind',e.action,'at',e.happened_at,'page',e.page,'sku',e.sku,'name',p.name,'label',cv.label,
      'detail',e.detail,'qty',e.quantity) ORDER BY e.happened_at,e.id) events
      FROM visit_actions e LEFT JOIN catalog_variants cv ON cv.id=e.sku
      LEFT JOIN catalog_products p ON p.id=cv.product_id
      WHERE e.timeline_id=t.id AND e.action NOT IN ('active','heat')) a ON true
    LEFT JOIN LATERAL (SELECT json_agg(json_build_object('number',r.number,'created',r.created_at,
      'status',r.payment_status,'amount',r.total_cents,'paid',(SELECT min(h.created_at)
        FROM order_events h WHERE h.order_id=r.id AND h.type='payment_paid')) ORDER BY r.created_at) orders
      FROM visit_orders m JOIN orders r ON r.id=m.order_id WHERE m.timeline_id=t.id AND NOT r.is_test) o ON true
    WHERE t.started_at>now()-interval '30 days' AND ($1::uuid IS NULL OR t.id=$1)
    AND ($3='' OR v.source=$3)
    AND ($4='' OR s.visitor_number::text=$4 OR left(t.id::text,8)=$4 OR EXISTS
      (SELECT 1 FROM visit_orders l JOIN orders z ON z.id=l.order_id
       WHERE l.timeline_id=t.id AND z.number=$4 AND NOT z.is_test))
    AND ($5='' OR ($5='paid' AND EXISTS (SELECT 1 FROM visit_orders l JOIN orders z ON z.id=l.order_id
      WHERE l.timeline_id=t.id AND z.payment_status='paid' AND NOT z.is_test))
      OR EXISTS(SELECT 1 FROM visit_actions e WHERE e.timeline_id=t.id AND e.action=$5))
    ORDER BY t.updated_at DESC,t.id LIMIT 31 OFFSET $2`,
    [id||null,offset,params.get('source')||'',(params.get('q')||'').trim().replace(/^№/,''),params.get('action')||'']);
  return rows;
}

// One maximum per visit and page, even if a visitor returned or jumped several steps.
export async function heatmap(db) {
  const {rows}=await db.query(`WITH visits AS (
    SELECT e.page,t.device,t.id,max(CASE WHEN e.action='depth' AND e.quantity IN (25,50,75,100)
      THEN e.quantity ELSE 0 END) AS depth
    FROM visit_timelines t JOIN visit_actions e ON e.timeline_id=t.id
    WHERE t.started_at>now()-interval '30 days' AND e.action IN ('page','depth','heat')
    GROUP BY e.page,t.device,t.id
  )
  SELECT page,device,'depth' AS zone,depth AS cell,count(*)::int AS n FROM visits GROUP BY page,device,depth
  UNION ALL
  SELECT e.page,t.device,e.detail,e.quantity,count(*)::int
    FROM visit_timelines t JOIN visit_actions e ON e.timeline_id=t.id
    WHERE t.started_at>now()-interval '30 days' AND e.action='heat'
    GROUP BY e.page,t.device,e.detail,e.quantity`);
  return {rows:rows.filter(row=>telegramVisitPage(row.page))};
}
