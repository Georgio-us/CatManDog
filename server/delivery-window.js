import { productDeliveryKind } from '../delivery-timing.js';

// Valencia fulfilment calendar. 2027: Decree 42/2026 and municipal holidays
// (22 January, 5 April). Extend the variable dates before the next year.
const fixed = new Set(['01-01','01-06','03-19','05-01','10-09','10-12','11-01','12-06','12-08','12-25']);
const special = new Set(['2026-01-22','2026-04-03','2026-04-06','2026-04-13','2026-06-24',
  '2026-08-15','2027-01-22','2027-03-26','2027-03-29','2027-04-05']);
const madrid = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Europe/Madrid', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit',hourCycle:'h23'
});

export function businessWindow(at, [min,max]) {
  const {year,month,day,hour} = Object.fromEntries(madrid.formatToParts(new Date(at)).map(p=>[p.type,p.value]));
  const cursor = new Date(Date.UTC(+year,+month-1,+day));
  const iso = () => cursor.toISOString().slice(0,10);
  const next = () => cursor.setUTCDate(cursor.getUTCDate()+1);
  const closed = () => [0,6].includes(cursor.getUTCDay()) || fixed.has(iso().slice(5)) || special.has(iso());
  // Local stock follows calendar days, including weekends and holidays.
  if (min === 0 && max === 0) {
    if (+hour >= 17) next();
    return {processing:iso(),from:iso(),to:iso()};
  }
  if (+hour >= 17) next();
  while (closed()) next();
  const processing = iso();
  let from;
  for (let count = 1; count <= max; count++) {
    do { next(); } while (closed());
    if (count === min) from = iso();
  }
  return { processing, from, to:iso() };
}

export function orderLeadTime(items, mode, postcode) {
  if (items.some(item => item.saleStatus === 'preorder' || productDeliveryKind({
    productId:item.productId, pickupAvailable:item.sourceMode === 'on_hand',
    fulfillment:item.sourceMode === 'on_hand' ? 'stock' : 'supplier'
  }) !== 'standard')) return null;
  if (mode === 'national') return /^(35|38|51|52)/.test(postcode) ? [4,10] : [2,5];
  return items.every(item => item.sourceMode === 'on_hand') ? [0,0] : [2,3];
}
