import { whatsappDigits } from '../support-phone.js';
import { randomBytes } from 'node:crypto';
import { tokenDigest } from './auth.js';
import { json, readJson } from './http.js';

const cookieName = 'cmd_support';
const active = "created_at > now() - interval '24 hours'";
const requestId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

// A private bot chat authenticates its owner. A group must explicitly name
// an operator as well, so other members cannot reply on behalf of the shop.
export function operatorId(env) {
  const chat = env.TELEGRAM_CHAT_ID || '';
  if (/^[1-9]\d*$/.test(chat)) return chat;
  return /^[1-9]\d*$/.test(env.TELEGRAM_SUPPORT_OPERATOR_ID || '') ? env.TELEGRAM_SUPPORT_OPERATOR_ID : null;
}

export async function receiveSupportReply(db, message, env) {
  const chat = env.TELEGRAM_CHAT_ID;
  const parent = message.reply_to_message;
  const text = message.text?.trim();
  if (!parent || !text || message.from?.is_bot || String(message.chat?.id) !== chat ||
      !operatorId(env) || String(message.from?.id) !== operatorId(env) ||
      String(parent.from?.id) !== env.TELEGRAM_BOT_TOKEN.split(':')[0] ||
      !Number.isSafeInteger(parent.message_id) || !Number.isSafeInteger(message.message_id)) return false;
  const result = await db.query(`INSERT INTO support_chat_messages(session_hash,chat_id,telegram_id,body)
    SELECT session_hash,chat_id,$3,$4 FROM support_chat_messages
    WHERE chat_id=$1 AND telegram_id=$2 AND request_id IS NOT NULL AND ${active}
    ON CONFLICT (chat_id,telegram_id) DO NOTHING RETURNING id`,[chat,parent.message_id,message.message_id,text]);
  return result.rows.length > 0;
}

export async function handleSupportChat(db, req, res, { ready, env, send, rateLimit, secure }) {
  const available = Boolean(db && ready && operatorId(env));
  if (req.headers['x-storefront-chat'] !== '1') return json(res,403,{error:'origin'});
  if (!available) return json(res,503,{error:'unavailable'});
  const cookie = (req.headers.cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
  let token = cookie?.slice(cookieName.length+1);
  const known = /^[a-f0-9]{64}$/.test(token || '');
  if (!known) token = randomBytes(32).toString('hex');
  const hash = tokenDigest(token);
  const chat = env.TELEGRAM_CHAT_ID;
  const headers = {'Set-Cookie':`${cookieName}=${token}; Path=/api/support-chat; HttpOnly; SameSite=Strict; Max-Age=86400${secure ? '; Secure' : ''}`};
  if (req.method === 'GET') {
    if (!known) return json(res,200,{messages:[]},headers);
    const history = await db.query(`SELECT id, request_id IS NULL AS staff,body,whatsapp_requested AS whatsapp FROM support_chat_messages
      WHERE session_hash=$1 AND chat_id=$2 AND telegram_id IS NOT NULL AND ${active}
      ORDER BY id DESC LIMIT 100`,[hash,chat]);
    return json(res,200,{messages:history.rows.reverse()});
  }
  if (req.method !== 'POST') return json(res,405,{error:'method'});
  if (!known) return json(res,409,{error:'session'});
  rateLimit(req,'chat-burst',30,1);
  rateLimit(req,'chat-'+hash,8,1);
  const { text, language, key, whatsapp = false, phone } = await readJson(req,8192) || {};
  const body = typeof text === 'string' ? text.trim() : '';
  if (!body || body.length>1200 || body.includes('\0') || typeof key!=='string' || !requestId.test(key) ||
      !['en','es','ru','uk'].includes(language)) return json(res,400,{error:'invalid'});
  const number = whatsapp === true ? whatsappDigits(phone) : '';
  if (typeof whatsapp !== 'boolean' || (whatsapp && !number)) return json(res,400,{error:'phone'});
  const inserted = await db.query(`INSERT INTO support_chat_messages(session_hash,request_id,chat_id,body,whatsapp_requested)
    VALUES($1,$2,$3,$4,$5) ON CONFLICT(session_hash,request_id) DO NOTHING RETURNING id`,[hash,key,chat,body,whatsapp]);
  const id = inserted.rows[0]?.id;
  if (!id) {
    const prior = await db.query('SELECT telegram_id FROM support_chat_messages WHERE session_hash=$1 AND request_id=$2 AND body=$3 AND whatsapp_requested=$4',[hash,key,body,whatsapp]);
    return prior.rows[0]?.telegram_id ? json(res,200,{ok:true},headers) : json(res,409,{error:'pending'});
  }
  let telegramId;
  try {
    const channel = number ? `Просит ответить в WhatsApp · +${number}` : 'Ответьте текстом через «Ответить» на это сообщение';
    telegramId = await send(`Вопрос с сайта · ${language.toUpperCase()} · #${hash.slice(0,8)}\n${channel}\n\n${body}`, number);
    if (!Number.isSafeInteger(telegramId)) throw new Error('No message ID');
  } catch {
    await db.query('DELETE FROM support_chat_messages WHERE id=$1 AND telegram_id IS NULL',[id]);
    return json(res,502,{error:'unavailable'});
  }
  await db.query('UPDATE support_chat_messages SET telegram_id=$2 WHERE id=$1',[id,telegramId]);
  return json(res,200,{ok:true},headers);
}
