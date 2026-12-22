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

test('open box sticks link one welcome gift, never a retail pack or packaging charge',async()=>{
  for (const [used,duplicate] of [[0,false],[11,false],[0,true]]) {
    const calls=[];
    const c={release(){},async query(sql,args){
      calls.push({sql,args});
      return {rows:[{used}],rowCount:duplicate && sql.includes('INSERT INTO order_gift_items')?0:1};
    }};
    const result=recordOrderPackaging({connect:async()=>c},'owner','id',{churu_stick:2});
    if (used || duplicate) {
      await assert.rejects(result,{status:409});
      assert.equal(calls.at(-1).sql,'ROLLBACK');
    } else {
      await result;
      const gift=calls.find(x=>x.sql.includes('INSERT INTO order_gift_items')).args;
      const expense=calls.find(x=>x.sql.includes('INSERT INTO owner_expenses')).args;
      assert.equal(gift[4],92);
      assert.equal(gift[5],expense[1]);
      assert.deepEqual(expense.slice(3,5),[2,92]);
      assert.equal(calls.at(-1).sql,'COMMIT');
    }
    assert.ok(!calls.some(x=>/sale_packaging_items|catalog_variants|inventory_movements/.test(x.sql)));
  }
});

test('stick return reverses only one linked open-box issue and rejects duplicates',async()=>{
  const {returnStickGift}=await import('../server/manual-operations.js');
  const log=[];
  let returned=false;
  const c={release(){},async query(sql,args){
    log.push(sql);
    if(sql.includes('UPDATE order_gift_items')){
      assert.match(sql,/returned_at IS NULL/);
      assert.match(sql,/stock_movement_id IS NULL/);
      assert.deepEqual(args,['order','order-stick-order',2]);
      if(returned) return {rows:[]};
      returned=true;
      return {rows:[{quantity:2,cost_cents:92}]};
    }
    return {rows:[]};
  }};
  const run=qty=>returnStickGift({connect:async()=>c},'owner','order',qty);
  await assert.rejects(run(0),{status:400});
  await run(2);
  assert.equal(log.at(-1),'COMMIT');
  await assert.rejects(run(2),{status:409});
  assert.equal(log.at(-1),'ROLLBACK');
  assert.equal(log.filter(q=>q.includes('INSERT INTO admin_audit_events')).length,1);
  assert.ok(!log.some(q=>/DELETE|UPDATE orders|catalog_variants|inventory_movements|sale_packaging_items/.test(q)));
});
