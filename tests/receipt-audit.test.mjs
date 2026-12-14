import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptAudit} from '../server/receipt-audit.js';

test('one missing invoice across multiple movements disappears after attachment', () => {
  const rows = ['a','b'].map(variant_id => ({variant_id,id:variant_id,reference:'A'}));
  const before = structuredClone(rows);
  assert.deepEqual(receiptAudit([],rows),[{label:'A',variants:['a','b'],ids:['a','b']}]);
  assert.deepEqual(rows,before);
  assert.deepEqual(receiptAudit([],rows.map(r=>({...r,filename:'A.pdf'}))),[]);
});

test('same SKU on two receipts never silently selects newest cost', () => {
  const items = [{variantId:'a'},{variantId:'a',purchaseDocumentRef:'B'}];
  const gaps = receiptAudit([{items}], [{variant_id:'a',id:'1',filename:'A.pdf'},
    {variant_id:'a',id:'2',delivery_id:'x',document_number:'B'}]);
  assert.deepEqual(gaps,[]);
  assert.deepEqual(items[0].receipts.map(r=>r.id),['1','2']);
  assert.deepEqual(items[1].receipts.map(r=>r.deliveryId),['x']);
});

test('signed adjustments on one document count once, separate receipts stay distinct', () => {
  const item = {variantId:'a'};
  const rows = [2,-1,1,4].map((units,i)=>({id:String(i),variant_id:'a',units,
    sha256:i===3?'new':'old',filename:i===3?'2.jpg':'1.jpg'}));
  assert.deepEqual(receiptAudit([{items:[item]}],rows),[]);
  assert.deepEqual(item.receipts.map(r=>r.units),[2,4]);
});

test('actual issue excludes later restocks, payment alone does not', () => {
  const items = [{variantId:'a',issuedAt:'2026-02-01'},{variantId:'a'},
    {variantId:'a',issuedAt:'2025-12-01'}];
  receiptAudit([{items,date:'2026-01-02'}],['2026-01-01','2026-03-01'].map(created_at=>
    ({variant_id:'a',created_at,id:created_at,filename:created_at+'.pdf'})));
  assert.deepEqual(items.map(i=>i.receipts.length),[1,2,0]);
  assert.equal(items[2].noReceiptAtIssue,true);
});
