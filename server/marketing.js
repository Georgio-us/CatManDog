import { randomUUID, createHash } from 'node:crypto';
import { packagingMaterials, readUnlinkedGiftWriteoff, writeoffCost } from './manual-operations.js';
import { issuePurpose } from './inventory-capital.js';

function check(ok, message = 'Проверьте состав расхода', status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
const count = n => Number.isInteger(n) && n > 0 && n <= 999;
const valid = s => typeof s === 'string' && s.trim() && s.length <= 200;

export async function recordMarketing(db, staff, data, move) {
  const {title, date, stock = [], direct = [], packaging = {}, previous, reserve = {}} = data;
  check(valid(title) && valid(data.reference) && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date));
  const reference = data.reference.trim().replace(/\s+/g,' ').toUpperCase();
  check(Array.isArray(stock) && Array.isArray(direct) && stock.length + direct.length <= 100);
  check(new Set(stock.map(x => x.sku)).size === stock.length);
  const items = [], retained = [], moves = [], used = [];
  let units = 0;
  for (const [code, qty] of Object.entries(packaging)) {
    const m = packagingMaterials.find(x => x.code === code);
    check(m && count(qty));
    units += m.cost1e4 * qty;
    items.push({name:m.name, qty, cost1e4:m.cost1e4, source:'Упаковка'});
  }
  for (const {name,cents,keep} of direct) {
    check(valid(name) && Number.isInteger(cents) && cents > 0 && cents <= 1000000 && typeof keep === 'boolean');
    (keep ? retained : items).push({name, cents, qty:1, source:'Чек'});
  }
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    check(!(await c.query('SELECT id FROM marketing_events WHERE reference=$1',[reference])).rows.length,
      'Основание уже зарегистрировано',409);
    if (previous) {
      check(/^[0-9a-f-]{36}$/.test(previous));
      const gift = await readUnlinkedGiftWriteoff(c, previous);
      items.push({name:gift.giftDescription, cents:gift.giftCost, source:'Списано ранее', previous});
      moves.push([previous,0]);
    }
    for (const id of Object.keys(reserve).sort()) {
      const qty = reserve[id];
      check(count(qty) && /^[0-9a-f-]{36}$/.test(id));
      const r = (await c.query('SELECT * FROM marketing_reserves WHERE id=$1 FOR UPDATE',[id])).rows[0];
      check(r && qty <= r.remaining,'Недостаточно в остатке подарков',409);
      const cents = Math.round(r.cents * qty / r.remaining);
      items.push({name:r.name, qty, cents, source:'Из остатка', id});
      used.push([qty,cents,id]);
    }
    for (const {sku,qty,parts=1} of stock.sort((a,b)=>String(a.sku).localeCompare(String(b.sku)))) {
      check(valid(sku) && count(qty) && count(parts) && (parts === 1 || qty < parts));
      const boxes = parts === 1 ? qty : 1;
      const row = (await c.query(`SELECT v.stock_quantity,v.reserved_quantity,p.name,v.label,
        b.quantity verified_quantity,b.total_cost_cents verified_cost_cents,b.document_ref
        FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
        JOIN verified_purchase_costs b ON b.variant_id=v.id WHERE v.id=$1 FOR UPDATE OF v,b`,[sku])).rows[0];
      check(row && row.stock_quantity-row.reserved_quantity >= boxes,
        'Проверьте SKU, свободный остаток и подтверждённую закупку - '+sku,409);
      const {unit,line} = writeoffCost(row,boxes);
      const cents = parts === 1 ? line : Math.round(line * qty / parts);
      check(cents > 0 && (parts === 1 || line >= parts));
      const name = [row.name,row.label].filter(Boolean).join(' · ');
      items.push({name,sku,qty,parts,cents,source:row.document_ref,after:row.stock_quantity-boxes});
      if (parts > 1) retained.push({name:name+' · отдельные пачки',sku,qty:parts-qty,cents:line-cents,source:row.document_ref});
      if (data.confirm) {
        await c.query(`UPDATE catalog_variants SET stock_quantity=stock_quantity-$1,
          availability=CASE WHEN stock_quantity=$1 THEN 'source_on_demand' ELSE availability END,
          updated_at=now() WHERE id=$2`,[boxes,sku]);
        moves.push([await move(c,{variantId:sku,staffId:staff,reason:'marketing_expense',
          unitCostCents:unit,unitCostIncludesIva:true,writeoffTotalCents:cents,deltaOnHand:-boxes,
          onHandAfter:row.stock_quantity-boxes,reservedAfter:row.reserved_quantity,
          note:title+(parts>1 ? ' · выдано '+qty+' из '+parts+' пачек, остальные в остатке подарков' : '')}),line-cents]);
      }
    }
    const packagingCents = Math.round(units/100);
    const total = items.reduce((sum,x)=>sum+(x.cents ?? 0),packagingCents);
    check(total > 0,'Укажите расход');
    const details = {items,retained,packagingCents,total};
    const hash = createHash('sha256').update(JSON.stringify([title,date,reference,details])).digest('hex');
    if (!data.confirm) {
      await c.query('ROLLBACK');
      return {details,hash};
    }
    check(data.confirm === hash,'Состав или стоимость изменились. Проверьте заново',409);
    const event = randomUUID();
    await c.query(`INSERT INTO marketing_events(id,reference,title,spent_on,details,staff_id)
      VALUES($1,$2,$3,$4,$5,$6)`,[event,reference,title,date,details,staff]);
    for (const [id,held] of moves) await c.query(
      'INSERT INTO marketing_movements(movement_id,event_id,reserve_cents) VALUES($1,$2,$3)',[id,event,held]);
    for (const args of used) await c.query('UPDATE marketing_reserves SET remaining=remaining-$1,cents=cents-$2 WHERE id=$3',args);
    for (const x of retained) await c.query('INSERT INTO marketing_reserves(id,event_id,name,remaining,cents) VALUES($1,$2,$3,$4,$5)',
      [randomUUID(),event,x.name,x.qty,x.cents]);
    await c.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'marketing_recorded',$3,$4)`,[randomUUID(),staff,event,{reference,total,moves}]);
    await c.query('COMMIT');
    return {event,total};
  } catch (e) {
    await c.query('ROLLBACK');
    if (e.code === '23505') check(false,'Расход уже учтён',409);
    throw e;
  } finally { c.release(); }
}

// One snapshot so a concurrent link cannot appear as both an event and a standalone issue.
export async function marketingLedger(db, totals) {
  const {rows:[ledger]} = await db.query(`SELECT
    (SELECT json_agg(e ORDER BY spent_on DESC) FROM marketing_events e) events,
    (SELECT json_agg(r ORDER BY name) FROM marketing_reserves r WHERE remaining>0) reserves,
    (SELECT json_agg(json_build_object('name',p.name,'quantity',-m.delta_on_hand,
      'costCents',coalesce(m.writeoff_total_cents,m.capital_cost_cents)))
      FROM inventory_movements m JOIN catalog_variants v ON v.id=m.variant_id
      JOIN catalog_products p ON p.id=v.product_id WHERE m.reason='marketing_expense'
      AND m.delta_on_hand<0 AND (${issuePurpose})='marketing'
      AND NOT EXISTS(SELECT 1 FROM marketing_movements mm WHERE mm.movement_id=m.id)) standalone`);
  const {events=[],reserves=[],standalone=[]} = Object.fromEntries(Object.entries(ledger).filter(([,v])=>v));
  const total = standalone.some(x=>x.costCents==null) ? null :
    standalone.reduce((s,x)=>s+x.costCents,0)+events.reduce((s,x)=>s+x.details.total,0);
  const result = totals.margin?.resultCents;
  for (const r of reserves) r.retailTarget=retailSplit(r,events.find(e=>e.id===r.event_id))?.target;
  return {events,reserves,standalone,total,business:result == null || total == null ? null : result-total};
}

// A box already left inventory when one pouch was gifted. Reclassify the
// untouched balance once, without another purchase or marketing expense.
export function retailSplit(reserve,event) {
  const part = event?.details?.retained?.find(x => x.name === reserve.name && x.sku);
  const line = part && event.details.items.find(x => x.sku === part.sku && x.parts > 1);
  if (!line || part.qty !== reserve.remaining || part.cents !== reserve.cents ||
      !count(part.qty) || part.qty + line.qty !== line.parts || !part.cents ||
      !part.sku.includes('-'+line.parts+'x')) return null;
  return {box:part.sku,target:part.sku.replace('-'+line.parts+'x','-'),source:part.source};
}

export async function releaseRetailSplit(db,staff,data,move) {
  const c=await db.connect();
  try {
    await c.query('BEGIN');
    const {rows:[r]}=await c.query(`SELECT r.*,e.details FROM marketing_reserves r
      JOIN marketing_events e ON e.id=r.event_id WHERE r.id=$1 FOR UPDATE OF r`,[data.id]);
    const split=r && retailSplit(r,r);
    check(split && split.target===data.target && r.remaining===data.qty && r.cents===data.cents,
      'Проверьте остаток открытого короба',409);
    const {rows:batch}=await c.query(`SELECT m.id,m.supplier_id,b.document_ref,b.supplier_label
      FROM marketing_movements mm JOIN inventory_movements m ON m.id=mm.movement_id
      JOIN verified_purchase_costs b ON b.variant_id=m.variant_id
      WHERE mm.event_id=$1 AND m.variant_id=$2 AND mm.reserve_cents=$3
      AND m.reason='marketing_expense' AND m.delta_on_hand=-1 AND b.document_ref=$4
      AND b.quantity=1 AND b.total_cost_cents=m.writeoff_total_cents+mm.reserve_cents
      FOR UPDATE OF m,mm,b`,[r.event_id,split.box,r.cents,split.source]);
    check(batch.length===1,'Не совпадает стоимость короба по документу',409);
    const [box]=batch;
    const {rows:[v]}=await c.query(`SELECT id FROM catalog_variants WHERE id=$1 AND active
      AND coalesce(stock_quantity,0)=0 AND reserved_quantity=0
      AND NOT EXISTS(SELECT 1 FROM verified_purchase_costs WHERE variant_id=$1)
      AND NOT EXISTS(SELECT 1 FROM inventory_movements WHERE variant_id=$1)
      FOR UPDATE`,[split.target]);
    check(v,'Для переноса нужна новая поштучная карточка без движений',409);
    const note='Из открытого короба '+split.box+' · '+box.document_ref;
    await c.query(`INSERT INTO verified_purchase_costs
      (variant_id,document_ref,quantity,total_cost_cents,note,created_by,supplier_label)
      VALUES($1,$2,$3,$4,$5,$6,$7)`,[v.id,box.document_ref,r.remaining,r.cents,note,staff,box.supplier_label]);
    await c.query("UPDATE catalog_variants SET stock_quantity=$2,availability='on_hand',updated_at=now() WHERE id=$1",[v.id,r.remaining]);
    const id=await move(c,{variantId:v.id,staffId:staff,supplierId:box.supplier_id,reason:'repack_in',
      unitCostCents:Math.round(r.cents/r.remaining),unitCostIncludesIva:true,
      idempotencyKey:'retail-split:'+box.id,deltaOnHand:r.remaining,onHandAfter:r.remaining,reservedAfter:0,note});
    await c.query('UPDATE marketing_reserves SET remaining=0,cents=0 WHERE id=$1',[r.id]);
    await c.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'retail_split',$3,$4)`,[randomUUID(),staff,v.id,{...data,movement:id,box:box.id}]);
    await c.query('COMMIT');
    return {ok:true};
  } catch(e) { await c.query('ROLLBACK');throw e; } finally { c.release(); }
}
