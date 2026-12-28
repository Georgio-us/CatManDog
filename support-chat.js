import { whatsappDigits } from './support-phone.js';
import { supportCopy } from './support-copy.js';

const icon = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const chat = icon('M8 19 3 22l1-6a9 9 0 1 1 4 3ZM8 9h8m-8 4h5');
const channel = {
  es:['mascotas','Canal de Telegram'], ru:['ru','Канал в Telegram'],
  uk:['ua','Канал у Telegram'], en:['mascotas','Telegram channel (ES)']
};
function contactLinks(language) {
  const [code,label]=channel[language];
  return `<a href="tel:+34665240277">+34 665 240 277</a><a href="mailto:support@catmandog.es">support@catmandog.es</a><a href="https://wa.me/34665240277" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="https://www.instagram.com/catmandog.es/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://t.me/catmandog_${code}_es" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

export function mountSupport(language) {
  const copy = supportCopy[language];
  if (!copy || !document.querySelector('.footer') || document.querySelector('#shop-chat')) return;
  const contacts = contactLinks(language);
  const root = document.createElement('div');
  root.setAttribute('data-no-translate','');
  root.id = 'shop-chat';
  root.innerHTML = `<button type="button" class="help-open" aria-label="${copy.title}" aria-haspopup="dialog">${chat}<span>${copy.title}</span></button>
    <div class="help-invite" hidden><button type="button">${copy.invite}</button><button type="button" aria-label="${copy.close}">${icon('M6 6l12 12M18 6 6 18')}</button></div>
    <dialog aria-labelledby="help-title" data-clarity-mask="true">
      <header><div class="help-mark">${chat}</div><strong id="help-title">${copy.title}</strong><button type="button" aria-label="${copy.close}">${icon('M6 6l12 12M18 6 6 18')}</button></header>
      <div class="help-body"><p class="help-intro">${copy.intro}</p>
      <div class="help-log" role="log" aria-live="polite"></div>
      <form><div class="help-compose"><textarea maxlength="1200" rows="1" placeholder="${copy.write}" aria-label="${copy.write}" required></textarea>
          <button type="submit" disabled aria-label="${copy.send}">${icon('M12 19V5m-6 6 6-6 6 6')}</button>
        </div>
        <label class="help-choice"><input type="checkbox" aria-controls="help-number"> ${copy.whatsapp}</label>
        <div id="help-number" hidden>
          <label for="help-phone">${copy.phone}</label>
          <input id="help-phone" type="tel" autocomplete="tel" maxlength="24" disabled placeholder="+34 600 000 000" aria-describedby="help-phone-note help-error">
          <small id="help-phone-note">${copy.phoneNote}</small>
          <span id="help-error" role="alert"></span>
        </div>
      </form>
      <p role="status"></p><button class="help-retry" type="button" hidden>${copy.retry}</button>
      <small>${copy.note} <a target="_blank" rel="noopener" href="/privacy${language==='ru'?'':'-'+language}.html#support-chat">${copy.privacy}</a></small>
      <details><summary>${copy.contacts}</summary><div class="help-contacts">${contacts}</div></details>
      </div>
    </dialog>`;
  document.body.append(root);
  const el = selector => root.querySelector(selector);
  const panel=el('dialog'), launcher=el('.help-open'), log=el('.help-log'), form=el('form');
  const input=el('textarea'), send=el('form button'), status=el('[role=status]'), retry=el('.help-retry');
  const choice=el('.help-choice input'), details=el('#help-number'), phone=el('#help-phone'), error=el('#help-error');
  const footer = document.querySelector('.footer a[href$="#/support"]');
  if (footer) {
    footer.insertAdjacentHTML('beforebegin',`<div class="help-contacts" data-no-translate><button type="button">${copy.title}</button>${contacts}</div>`);
    footer.previousElementSibling.querySelector('button').onclick = open;
  }
  let busy=false, ready=false, timer, last='', pending, generation=0;
  const store = (name, value) => {
    try {
      if (value !== undefined) localStorage.setItem('cmd-help-'+name,String(value));
      return Number(localStorage.getItem('cmd-help-'+name)) || 0;
    } catch { return 0; }
  };
  let until = store('until');
  const invitation=el('.help-invite');
  let hideTimer;
  function dismiss() {
    clearTimeout(hideTimer);
    invitation.hidden=true;
    launcher.classList.remove('nudged');
  }
  function quiet() {
    dismiss();
    try { sessionStorage.setItem('cmd-help-quiet','1'); } catch {}
  }
  function alreadyQuiet() {
    try { return sessionStorage.getItem('cmd-help-quiet')==='1'; } catch { return true; }
  }
  invitation.firstElementChild.onclick=open;
  invitation.lastElementChild.onclick=quiet;
  // Carry visible time across page loads in this tab, without contacting the chat API.
  const delay=15000;
  let started, promptTimer;
  function invite() {
    if (alreadyQuiet() || panel.open || store('until')>Date.now() || document.hidden) return;
    if (!launcher.getClientRects().length || launcher.classList.contains('has-reply') ||
        document.activeElement?.matches('input,textarea,select,[contenteditable]') ||
        /checkout|payment|success/i.test(location.pathname+location.hash)) return;
    quiet();
    invitation.hidden=false;
    launcher.classList.add('nudged');
    hideTimer=setTimeout(dismiss,10000);
  }
  function begin() {
    if (started!==undefined || document.hidden || alreadyQuiet() || until>Date.now()) return;
    let elapsed;
    try { elapsed=Number(sessionStorage.getItem('cmd-help-elapsed')) || 0; } catch { return; }
    started=performance.now()-elapsed;
    promptTimer=setTimeout(invite,Math.max(0,delay-elapsed));
  }
  function pause() {
    dismiss();
    if(started===undefined) return;
    clearTimeout(promptTimer);
    if(!alreadyQuiet()) {
      try { sessionStorage.setItem('cmd-help-elapsed',String(Math.min(delay,performance.now()-started))); } catch {}
    }
    started=undefined;
  }
  begin();
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',begin);
  document.addEventListener('visibilitychange',()=>document.hidden ? pause() : begin());
  window.addEventListener('catmandog:analytics-consent',()=>{
    if (started!==undefined && performance.now()-started>=delay) invite();
  });
  window.addEventListener('hashchange',dismiss);
  document.addEventListener('focusin',event=>{
    if(event.target.matches('input,textarea,select,[contenteditable]')) dismiss();
  });
  function schedule() {
    clearTimeout(timer);
    if (!document.hidden && (panel.open || until>Date.now()))
      timer=setTimeout(refresh,panel.open ? 4000 : 15000);
  }
  async function request(data) {
    const response=await fetch('/api/support-chat',{
      method:data?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(10000),
      headers:{'X-Storefront-Chat':'1','Content-Type':'application/json'},
      body:data?JSON.stringify(data):undefined
    });
    if(!response.ok) throw new Error(String(response.status));
    return response.json();
  }
  function controls() {
    send.disabled=busy || !ready || !input.value.trim();
    input.disabled=busy;
    choice.disabled=busy;
    phone.disabled=busy || !choice.checked;
  }
  function display(messages) {
    const newest=messages.at(-1)?.id || '';
    const reply=messages.filter(m=>m.staff).at(-1)?.id;
    const unread=!panel.open && Number(reply)>store('seen');
    if(unread) quiet();
    launcher.classList.toggle('has-reply',unread);
    launcher.setAttribute('aria-label',unread?copy.reply:copy.title);
    el('.help-open span').textContent=unread?copy.reply:copy.title;
    if(!panel.open) return;
    if(reply) store('seen',reply);
    if(last===newest) return;
    last=newest;
    log.replaceChildren(...messages.map(message=>{
      const row=document.createElement('div'), label=document.createElement('b');
      label.textContent=message.staff?copy.shop:copy.me;
      if(!message.staff) row.className='mine';
      row.append(label,document.createTextNode(message.body));
      return row;
    }));
    log.scrollTop=log.scrollHeight;
  }
  async function refresh() {
    if (busy) return;
    const turn=++generation;
    try {
      const {messages}=await request();
      if(turn!==generation) return;
      if(!Array.isArray(messages)) throw new Error('unavailable');
      display(messages);
      ready=true;
      retry.hidden=true;
      const latest=messages.at(-1);
      if(!pending) status.textContent=!latest || latest.staff ? '' : latest.whatsapp ? copy.sentWhatsapp : copy.sent;
    } catch {
      if(turn!==generation) return;
      status.textContent=ready?copy.reconnect:copy.offline;
      retry.hidden=false;
    } finally {controls();schedule();}
  }
  function open() {
    quiet();
    panel.showModal();
    fit();
    log.scrollTop=log.scrollHeight;
    launcher.classList.remove('has-reply');
    refresh();
  }
  // Keep the sheet inside the visible area when the iOS keyboard opens.
  function fit() {
    if(!panel.open || !window.visualViewport) return;
    const view=window.visualViewport;
    panel.style.setProperty('--help-height',view.height+'px');
    panel.style.setProperty('--help-bottom',Math.max(0,innerHeight-view.offsetTop-view.height)+'px');
    if(form.contains(document.activeElement)) document.activeElement.scrollIntoView({block:'nearest'});
  }
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  const head=el('header');
  let drag;
  head.onpointerdown=e=>{
    if(e.pointerType==='mouse' || !e.isPrimary || e.target.closest('button')) return;
    head.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  head.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    const y=e.clientY-drag.y;
    if(y>0 && y>Math.abs(e.clientX-drag.x)) panel.style.translate='0 '+y+'px';
    else panel.style.translate='';
  };
  head.onpointerup=head.onpointercancel=head.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId) return;
    const y=e.clientY-drag.y;
    if(e.type==='pointerup' && y>60 && y>Math.abs(e.clientX-drag.x)) panel.close();
    panel.style.translate='';
    drag=null;
  };
  launcher.onclick=open;
  el('header button').onclick=()=>panel.close();
  panel.onclose=()=>{
    schedule();
    if (pending && !busy) status.textContent=copy.failed;
  };
  retry.onclick=refresh;
  function sizeInput() {
    input.style.height='auto';
    input.style.height=input.scrollHeight+'px';
  }
  input.oninput=()=>{sizeInput();controls();};
  function resetPhoneError() {
    error.textContent='';
    phone.removeAttribute('aria-invalid');
  }
  phone.oninput=resetPhoneError;
  choice.onchange=()=>{
    details.hidden=!choice.checked;
    phone.value='';
    resetPhoneError();
    controls();
    if(choice.checked) phone.focus();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    event.stopPropagation();
    if(send.disabled) return;
    const text=input.value.trim();
    const digits=choice.checked ? whatsappDigits(phone.value) : '';
    if(choice.checked && !digits) {
      phone.setAttribute('aria-invalid','true');
      error.textContent=copy.invalidPhone;
      phone.focus();
      return;
    }
    const number=digits ? '+'+digits : undefined;
    if(pending?.text!==text || pending.phone!==number) {
      pending={text,language,key:crypto.randomUUID(),...(number ? {whatsapp:true,phone:number} : {})};
    }
    busy=true;
    generation++;
    controls();
    status.textContent=copy.wait;
    try {
      const result=await request(pending);
      if(!result.ok) throw new Error('failed');
      pending=null;
      input.value='';
      sizeInput();
      choice.checked=false;
      phone.value='';
      details.hidden=true;
      resetPhoneError();
      until=Date.now()+86400000;
      store('until',until);
      status.textContent=number ? copy.sentWhatsapp : copy.sent;
    } catch(error) {
      status.textContent=error.message==='429'?copy.limit:copy.failed;
    } finally {busy=false;controls();await refresh();}
  };
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
  if(until>Date.now()) refresh();
}
