import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptAudit} from '../server/receipt-audit.js';

test('one missing invoice across multiple movements disappears after attachment', () => {
  const rows = ['a','b'].map(variant_id => ({variant_id,id:variant_id,reference:'A'}));
  const before = structuredClone(rows);
  assert.deepEqual(receiptAudit([],rows),[{label:'A',variants:['a','b']}]);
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
