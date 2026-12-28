import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { handleSupportChat, receiveSupportReply, operatorId } from '../server/support-chat.js';
import { sendSupportMessage, pollTelegramCommands } from '../server/telegram.js';
import { supportCopy } from '../support-copy.js';

const env={TELEGRAM_CHAT_ID:'23',TELEGRAM_BOT_TOKEN:'12:test'};
const reply={chat:{id:23},from:{id:23},message_id:51,text:'Hello',
  reply_to_message:{message_id:45,from:{id:12}}};
const payload={key:'abcde123-1234-1234-1234-123456789012',text:'Question',language:'uk'};

function send(db, body, cookie='', options={}) {
  const req=Readable.from(body?[JSON.stringify(body)]:[]);
  req.headers={'x-storefront-chat':'1',cookie};
  req.method=body?'POST':'GET';
  const res={writeHead(code,h){this.code=code;this.headers=h;},end(raw){this.data=JSON.parse(raw);}};
  return handleSupportChat(db,req,res,{ready:true,secure:true,env,rateLimit(){},...options}).then(()=>res);
}

test('Chat is opt-in and separates visitors with secure random cookies',async()=>{
  const first=await send({}), second=await send({});
  const cookie=first.headers['Set-Cookie'];
  assert.match(cookie,/HttpOnly; SameSite=Strict; Max-Age=86400; Secure/);
  assert.notEqual(cookie,second.headers['Set-Cookie']);
  assert.deepEqual(first.data,{messages:[]});
  assert.equal((await send({},payload)).code,409);
  assert.equal((await send({},{...payload,text:' '},cookie)).code,400);
  assert.equal((await send({},{...payload,text:'x'.repeat(1201)},cookie)).code,400);
  assert.equal((await send(null)).code,503);
});

test('Chat sends only question and language context and binds Telegram ID to the pending row',async()=>{
  const cookie=(await send({})).headers['Set-Cookie'];
  const queries=[];
  const db={async query(sql,args){queries.push([sql,args]);return {rows:[{id:7}]};}};
  const result=await send(db,payload,cookie,{send:async text=>{
    assert.match(text,/UK/);
    assert.ok(text.endsWith('Question'));
    assert.ok(!text.includes(cookie.split(';')[0].split('=')[1]));
    return sendSupportMessage(text,env,async(url,request)=>{
      assert.equal(JSON.parse(request.body).chat_id,'23');
      return {ok:true,json:async()=>({ok:true,result:{message_id:45}})};
    });
  }});
  assert.equal(result.code,200);
  assert.deepEqual(queries[1][1],[7,45]);
  const error=await send(db,payload,cookie,{send:async()=>{throw Error('offline');}});
  assert.equal(error.code,502);
  assert.match(queries.at(-1)[0],/DELETE FROM support_chat_messages/);
});

test('Only an authorised text reply to this bot can reach the site',async()=>{
  const blocked=[{from:{id:24}},{from:{id:23,is_bot:true}},{chat:{id:42}},{reply_to_message:null},
    {reply_to_message:{message_id:45,from:{id:567}}},{text:' '}];
  for(const patch of blocked) assert.equal(await receiveSupportReply({}, {...reply,...patch}, env),false);
  assert.equal(operatorId({...env,TELEGRAM_CHAT_ID:'-42'}),null);
  const calls=[];
  await pollTelegramCommands({async query(sql,args){calls.push([sql,args]);return {rows:[]};}},
    async()=>({ok:true,json:async()=>({ok:true,result:[{update_id:9,message:reply}]})}),env);
  assert.equal(calls.length,3);
  assert.deepEqual(calls[1][1],['23',45,51,'Hello']);
  assert.match(calls[1][0],/ON CONFLICT/);
  assert.match(calls[1][0],/interval '24 hours'/);
  assert.deepEqual(calls[2][1],[10]);
});

test('Every customer-facing chat state has all four languages',()=>{
  for(const lang of ['en','es','ru','uk']){
    assert.deepEqual(Object.keys(supportCopy[lang]).sort(),Object.keys(supportCopy.en).sort());
    for(const text of Object.values(supportCopy[lang]))assert.ok(text.trim());
  }
});

test('WhatsApp is requested explicitly, with a valid international number and a manual reply button',async()=>{
  const cookie=(await send({})).headers['Set-Cookie'];
  const queries=[], outgoing=[];
  const db={async query(sql,args){ queries.push(args);return {rows:[{id:7}]}; }};
  const options={send:(text,number)=>sendSupportMessage(text,env,async(url,request)=>{
    outgoing.push(JSON.parse(request.body));
    return {ok:true,json:async()=>({ok:true,result:{message_id:45}})};
  },number)};
  for(const phone of ['','123','+34 12345','+34 600 000 000?text=hello',[],null]){
    assert.equal((await send(db,{...payload,whatsapp:true,phone},cookie,options)).code,400);
  }
  assert.equal(queries.length,0);
  assert.equal(outgoing.length,0);
  for(const [phone,expected] of [['600 000 000','34600000000'],['0034 600-000-000','34600000000'],['+44 7700 900123','447700900123']]){
    const response=await send(db,{...payload,whatsapp:true,phone},cookie,options);
    assert.equal(response.code,200);
    const msg=outgoing.at(-1);
    assert.deepEqual(msg.reply_markup.inline_keyboard,[[{text:'Ответить в WhatsApp',url:'https://wa.me/'+expected}]]);
    assert.ok(msg.text.includes('+'+expected));
    assert.ok(!JSON.stringify([queries,response.data]).includes(expected));
  }
  await send(db,{...payload,whatsapp:false,phone:'+34600000000'},cookie,options);
  assert.ok(!outgoing.at(-1).reply_markup);
  assert.ok(!outgoing.at(-1).text.includes('34600000000'));
});
