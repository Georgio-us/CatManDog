import test from 'node:test';
import assert from 'node:assert/strict';
import {recordOrderPackaging} from '../server/manual-operations.js';
import {summarizeOrder} from '../server/order-operations.js';

test('site packaging saves units at ledger precision and rounds after summing', async()=>{
  const inserts=[];
  const c={release(){}, async query(sql,args){
    if (sql.includes('INSERT INTO sale_packaging_items')) inserts.push(args);
    return {rows:[{}],rowCount:1};
  }};
  await recordOrderPackaging({connect:async()=>c},'owner','id',{box_500_350_300:1,sticker:2});
  assert.equal(inserts.length,2);
  assert.match(inserts[0][6],/2611000349/);
  const total=inserts.reduce((sum,row)=>sum+row[4]*row[5],0);
  assert.equal(total,16701);
  assert.equal(summarizeOrder({packaging_cost_1e4:total},[]).packagingCostCents,167);
});
test('reject invalid materials and roll back the entire set on duplicate',async()=>{
  for (const bad of [{},{sticker:-1},{other:1},{sticker:1.2}])
    await assert.rejects(recordOrderPackaging({},'owner','id',bad),{status:400});
  const queries=[];
  const c={release(){},async query(sql){
    queries.push(sql);
    return {rows:[{}],rowCount:0};
  }};
  await assert.rejects(recordOrderPackaging({connect:async()=>c},'owner','id',{sticker:2}),{status:409});
  assert.equal(queries.at(-1),'ROLLBACK');
});
