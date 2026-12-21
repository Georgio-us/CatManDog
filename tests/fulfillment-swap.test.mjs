import test from 'node:test';
import assert from 'node:assert/strict';
import {handleApi} from '../server/api.js';

async function closeOrder({mode='open_order', available=true, fee=null}={}){
  const movements=[];
  const id=crypto.randomUUID();
  let status;
  const db={connect:async()=>db,release(){},async query(sql,args){
    if(sql.includes('FROM staff_sessions'))return {rows:[{role:'owner',email:'qa@example.test',id}]};
    if(sql.includes('FROM orders WHERE id=$1 FOR UPDATE'))return {rows:[{id,status:'received',stock_state:'reserved',
      payment_status:'paid',stripe_fee_cents:fee,total_cents:1200}]};
    if(sql.includes('SELECT variant_id,quantity,source_mode'))return {rows:[{variant_id:'original',quantity:2,source_mode:mode}]};
    if(sql.includes('FOR UPDATE OF v')) return {rows:available?[{id:'actual'}]:[]};
    if(sql.includes('UPDATE catalog_variants'))return {rows:[{stock_quantity:3,reserved_quantity:0}]};
    if(sql.includes('INSERT INTO inventory_movements')) movements.push([args[1],args[8]]);
    return {rows:[]};
  }};
  const body={status:'delivered',substitution:{from:'original',to:'actual'},stripeFeeCents:50,note:'agreed'};
  await handleApi(db,{method:'PATCH',headers:{cookie:'cmd_staff_session='+'a'.repeat(64)},
    socket:{remoteAddress:'qa'},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}},
    {writeHead(n){status=n},end(){}},'/api/admin/orders/'+id+'/status');
  return {status,movements};
}

test('fulfillment issues the replacement exactly once and only from free stock',async()=>{
  assert.deepEqual(await closeOrder(),{status:200,movements:[['actual',-2]]});
  assert.deepEqual(await closeOrder({available:false}),{status:409,movements:[]});
  assert.deepEqual(await closeOrder({mode:'on_hand'}),{status:400,movements:[]});
  assert.deepEqual(await closeOrder({fee:99}),{status:409,movements:[]});
});
