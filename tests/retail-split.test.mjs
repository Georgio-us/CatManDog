import test from 'node:test';
import assert from 'node:assert/strict';
import {retailSplit,releaseRetailSplit} from '../server/marketing.js';
import {inventoryCapital} from '../server/inventory-capital.js';

const sku='demo-8x110g',name='Training';
const r={id:'reserve',name,remaining:7,cents:1801,event_id:'event',
  details:{items:[{sku,qty:1,parts:8}],retained:[{sku,name,qty:7,cents:1801,source:'invoice'}]}};
test('only untouched balances of a split box map to a unit SKU',()=>{
  assert.equal(retailSplit(r,r).target,'demo-110g');
  assert.equal(retailSplit({...r,remaining:6},r),null);
  assert.equal(retailSplit({...r,cents:0},r),null);
  assert.equal(retailSplit(r,{}),null);
});
test('retail split leaves the original purchase and one marketing issue',()=>{
  const base={sold:0,pending:0,supplier:'A',name};
  const totals=inventoryCapital([{...base,id:sku,stock:0,quantity:1,written:1,cost:2058,transferred:1801},
    {...base,id:'demo-110g',stock:7,quantity:7,written:0,cost:1801}]);
  assert.deepEqual([totals.bought,totals.written,totals.left,totals.gaps.length],[2058,257,1801,0]);
});
test('transfer uses original basis and rejects a repeat',async()=>{
  const moves=[],queries=[];
  const c={release(){},async query(sql,args){
    queries.push(sql);
    if(sql.includes('FROM marketing_reserves')) return {rows:[moves.length?{...r,remaining:0}:r]};
    if(sql.includes('FROM marketing_movements')) return {rows:[{id:'movement',document_ref:'invoice'}]};
    if(sql.includes('SELECT id FROM catalog_variants')) return {rows:[{id:'demo-110g'}]};
    if(sql.includes('INSERT INTO verified_purchase_costs')) assert.deepEqual(args.slice(0,4),['demo-110g','invoice',7,1801]);
    return {rows:[]};
  }};
  const run=()=>releaseRetailSplit({connect:async()=>c},'owner',{id:r.id,target:'demo-110g',qty:7,cents:1801},
    async(_,m)=>moves.push(m));
  await run();
  assert.equal(moves[0].reason,'repack_in');
  assert.equal(moves[0].deltaOnHand,7);
  assert.equal(queries.at(-1),'COMMIT');
  await assert.rejects(run(),{status:409});
  assert.equal(queries.at(-1),'ROLLBACK');
  assert.equal(moves.length,1);
});
