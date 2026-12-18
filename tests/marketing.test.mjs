import test from 'node:test';
import assert from 'node:assert/strict';
import {recordMarketing,marketingLedger} from '../server/marketing.js';

test('a split case transfers the remainder to gifts, with no sale or second charge', async () => {
  const writes = [], moves = [];
  const db = {connect: async()=>db,release(){},async query(sql,args){
    if (sql.includes('FOR UPDATE OF v')) return {rows:[{name:'Box',stock_quantity:1,reserved_quantity:0,
      verified_quantity:1,verified_cost_cents:2058,document_ref:'invoice'}]};
    if (sql.startsWith('INSERT') || sql.startsWith('UPDATE')) writes.push([sql,args]);
    return {rows:[]};
  }};
  const move = async (_,m)=>{ moves.push(m);return 'movement'; };
  const draft = {title:'Campaign',reference:'receipt',date:'2026-01-01',stock:[{sku:'box',qty:1,parts:8}],
    direct:[{name:'sample',cents:100,keep:false},{name:'later',cents:200,keep:true}],
    packaging:{green_bag:1,sticker:1,welcome_card:1,paper_coupon:1}};
  const {hash,details}=await recordMarketing(db,'staff',draft,move);
  assert.equal(writes.length+moves.length,0);
  assert.equal(details.total,494);
  assert.deepEqual(details.retained.map(x=>[x.qty,x.cents]),[[1,200],[7,1801]]);
  await recordMarketing(db,'staff',{...draft,confirm:hash},move);
  assert.equal(moves.length,1);
  assert.equal(moves[0].writeoffTotalCents,257);
  assert.equal(moves[0].onHandAfter,0);
  assert.ok(writes.every(([sql])=>!sql.includes('sales')));
  const totals={margin:{resultCents:1000}};
  const book=await marketingLedger({query:async()=>({rows:[{events:[{details}],standalone:[{costCents:10}]}]})},totals);
  assert.equal(book.business,496);
  assert.equal(totals.margin.resultCents,1000);
});
