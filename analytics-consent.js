import { journalIds } from './journal-routes.js';
import { INTERNAL_BROWSER_KEY, isInternalBrowser } from './analytics-audience.js';
import { telegramVisitPage, publicVisitPath } from './visit-routes.js?v=sessions-1';

const CONSENT_KEY = 'catmandog-analytics-consent-v1';
const MEASUREMENT_ID = 'G-CTTBQ7PJP9';
const COMMERCE_EVENTS = new Set(['view_item_list', 'select_item', 'view_item', 'add_to_cart', 'remove_from_cart',
  'view_cart', 'begin_checkout', 'add_shipping_info', 'add_payment_info', 'purchase']);
const VISIT_SESSION_KEY = 'catmandog-visit-session-v2';
export const VISIT_IDLE_MS = 10 * 60 * 1000;
const CART_ID_KEY = 'catmandog-observed-cart-v1';
const validCartId = value => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value || '');

export function takeVisitSession(storage, now, createId, campaignId = null) {
  let previous = null;
  try { previous = JSON.parse(storage.getItem(VISIT_SESSION_KEY) || 'null'); }
  catch { /* Missing or malformed storage starts a fresh visit */ }
  const elapsed = now - Number(previous?.lastSeen);
  const active = validCartId(previous?.id) && Number.isFinite(elapsed) &&
    elapsed >= 0 && elapsed < VISIT_IDLE_MS;
  const newCampaign = campaignId && campaignId !== previous?.campaignId;
  const isNew = !active || !!newCampaign;
  const id = isNew ? createId() : previous.id;
  storage.setItem(VISIT_SESSION_KEY, JSON.stringify({ id, lastSeen: now,
    campaignId: isNew ? campaignId : (campaignId || previous?.campaignId || null) }));
  return { id, isNew };
}

export function publicPageLocation(location) {
  const path = publicVisitPath(location.pathname, location.hash);
  return path ? `${location.origin}${path}` : null;
}

export function visitSource(referrer, origin) {
  if (!referrer) return 'direct';
  try {
    const url = new URL(referrer);
    if (url.origin === origin) return 'internal';
    const host = url.hostname.toLowerCase();
    if (/(^|\.)(?:google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)$/.test(host)) return 'search';
    if (/(^|\.)(?:instagram\.com|facebook\.com|fb\.com|tiktok\.com|pinterest\.com|youtube\.com|x\.com)$/.test(host)) return 'social';
    return 'other';
  } catch { return 'direct'; }
}

export function campaignFields(platform,id,search) {
  if(platform==='telegram' && /^(?:tg-vlc-0[1-5]|tg-es-01)-w1$/.test(id||'')) {
    return {campaign_source:'telegram',campaign_name:id,
      campaign_medium:/^tg-vlc-0[125]-/.test(id)?'paid_social':'organic_social'};
  }
  const params=new URLSearchParams(search);
  const medium=params.get('utm_medium');
  if(['instagram','facebook','telegram','tiktok','pinterest','youtube'].includes(platform) &&
    visitPlatform(search,'')===platform && ['social','organic_social','paid_social'].includes(medium))
    return {campaign_source:platform,campaign_medium:medium};
  return {};
}

export function visitPlatform(search, referrer) {
  const platform = value => {
    const name = String(value || '').toLowerCase();
    if (['instagram', 'ig', 'l.instagram.com'].includes(name)) return 'instagram';
    if (['facebook', 'fb', 'm.facebook.com'].includes(name)) return 'facebook';
    if (['tiktok', 'youtube', 'pinterest', 'telegram', 'tg'].includes(name))
      return name === 'tg' ? 'telegram' : name;
    return null;
  };
  try {
    const tagged = platform(new URLSearchParams(search).get('utm_source'));
    if (tagged) return tagged;
    const host = new URL(referrer).hostname.toLowerCase();
    if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
    if (/(^|\.)(facebook\.com|fb\.com)$/.test(host)) return 'facebook';
    if (/(^|\.)(t\.me|telegram\.org)$/.test(host)) return 'telegram';
    for (const name of ['tiktok', 'youtube', 'pinterest'])
      if (host === `${name}.com` || host.endsWith(`.${name}.com`)) return name;
  } catch { /* Referrer can be empty or unavailable */ }
  return null;
}

export function consentCopy(language) {
  return language === 'en' ? {
    title: 'Website analytics',
    description: 'With your permission, Microsoft Clarity creates heatmaps and session recordings. We use Google Analytics and save basket contents and checkout progress to understand where shoppers stop. The owner sees traffic sources, devices, pages, click maps, scroll depth, searches without the search terms, favourites and baskets. Visit history is linked to your order and kept for 30 days. The owner receives visit notifications via Telegram. Analytics only starts with your consent.',
    accept: 'Accept', reject: 'Decline', settings: 'Analytics settings', privacy: 'Privacy'
  } : language === 'uk' ? {
    title: 'Аналітика сайту',
    description: 'З вашого дозволу Microsoft Clarity створює теплові карти й записи сеансів на вітрині. Ми використовуємо Google Analytics і зберігаємо склад та етап кошика, щоб розуміти, де покупці зупиняються. Власник бачить джерело, пристрій, сторінки, теплову карту кліків і глибину прокручування, пошук без тексту запиту, обране й кошик. Історія пов’язана із замовленням і зберігається 30 днів. Сповіщення про візити надходять власнику в Telegram. До вашої згоди аналітика не завантажується.',
    accept: 'Прийняти', reject: 'Відхилити', settings: 'Налаштування аналітики',
    privacy: 'Конфіденційність'
  } : language === 'ru' ? {
    title: 'Аналитика сайта',
    description: 'С вашего разрешения Microsoft Clarity создаёт тепловые карты и записи сеансов на витрине. Мы используем Google Analytics и сохраняем состав и этап корзины, чтобы понимать, где покупатели останавливаются. Владелец видит источник, устройство, страницы, тепловую карту кликов и глубину прокрутки, поиск без текста запроса, избранное и корзину. История связана с заказом и хранится 30 дней. Уведомления о визитах приходят владельцу в Telegram. До согласия аналитика не загружается.',
    accept: 'Принять', reject: 'Отклонить', settings: 'Настройки аналитики',
    privacy: 'Конфиденциальность'
  } : {
    title: 'Analítica del sitio',
    description: 'Con tu permiso, Microsoft Clarity crea mapas de calor y grabaciones de sesiones en la tienda. Usamos Google Analytics y guardamos el contenido y la etapa de la cesta para saber dónde se detienen los compradores. El titular ve el origen, dispositivo, páginas, mapas de clics y profundidad de desplazamiento, búsquedas sin el texto, favoritos y cesta. El historial se vincula al pedido y se guarda 30 días. El titular recibe avisos de visitas por Telegram. No activamos la analítica antes de tu consentimiento.',
    accept: 'Aceptar', reject: 'Rechazar', settings: 'Preferencias de analítica',
    privacy: 'Privacidad'
  };
}

// Only coarse document cells and fixed categories leave the browser.
export function heatCell(event, width, height, scroll) {
  if (!event.detail || !(width>0 && height>0) || !event.target?.closest ||
      !event.target.closest('main,.header,footer') ||
      event.target.closest('form,input,textarea,select,[contenteditable],dialog,[role="dialog"],#analytics-consent,#analytics-settings')) return null;
  const x = Math.floor(event.clientX / width * 12);
  const y = Math.floor((event.clientY + scroll) / height * 20);
  if (!(x>=0 && x<12 && y>=0 && y<20)) return null;
  const zones = ['.header','.hero','.product-card','.food-filters,.home-catalog-filters','footer','button','a'];
  const index = zones.findIndex(selector => event.target.closest(selector));
  return {qty:y*12+x,detail:['header','hero','card','filters','footer','button','link'][index] || 'body'};
}

export function clarityPage({origin,pathname,search,hash}) {
  if (origin!=='https://catmandog.es' || /[?&](q|email|token|key|session_id|code)=/i.test(search+hash)) return false;
  const path=publicVisitPath(pathname,hash);
  return !!(path && telegramVisitPage(path)) ||
    (!hash.startsWith('#/') && /^\/(?:ru\/|uk\/)?regalos(?:\/(gatos|perros))?$/.test(pathname));
}

export function clarityTracker(win,doc) {
  let started=false, stopped=false;
  function stop(revoke=false) {
    if (revoke) {
      win.clarity?.('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
      for (const name of ['_clck','_clsk']) {
        for (const domain of ['', '; Domain=.catmandog.es'])
          doc.cookie=name+'=; Max-Age=0; Path=/'+domain;
      }
    }
    if (!started || stopped) return;
    stopped=true;
    win.clarity('stop');
  }
  function start() {
    if (started || !clarityPage(win.location) || isInternalBrowser()) return;
    started=true;
    win.clarity=win.clarity || function(){ (win.clarity.q ||= []).push(arguments); };
    win.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
    const script=doc.createElement('script');
    script.async=true;
    script.src='https://www.clarity.ms/tag/zy63uc04ya';
    doc.head.append(script);
    // Search terms can enter the hash through replaceState before the next render.
    doc.addEventListener('input',()=>stop(),true);
    win.addEventListener('hashchange',()=>{ if(!clarityPage(win.location)) stop(); });
  }
  return {start,stop};
}

export function installAnalytics(language) {
  const panel = document.querySelector('#analytics-consent');
  const settings = document.querySelector('#analytics-settings');
  if (!panel || !settings) return { pageView() {} };
  if (isInternalBrowser()) {
    panel.hidden = true;
    settings.hidden = true;
    return { pageView() {} };
  }
  window.addEventListener('storage', event => {
    if (event.key === INTERNAL_BROWSER_KEY && event.newValue === '1') window.location.reload();
  });
  const copy = consentCopy(language);
  panel.querySelector('h2').textContent = copy.title;
  panel.querySelector('p').textContent = copy.description;
  panel.querySelector('[data-analytics-accept]').textContent = copy.accept;
  panel.querySelector('[data-analytics-reject]').textContent = copy.reject;
  const privacy = panel.querySelector('a');
  privacy.textContent = copy.privacy;
  privacy.href = language === 'en' ? '/privacy-en.html' : language === 'ru' ? '/privacy.html' : language === 'uk' ? '/privacy-uk.html' : '/privacy-es.html';
  settings.textContent = copy.settings;
  let choice;
  try { choice = localStorage.getItem(CONSENT_KEY); } catch { choice = null; }
  const expandedKey = 'catmandog-timeline-consent-v2';
  try { if(choice==='accepted' && localStorage.getItem(expandedKey)!=='yes') choice=null; } catch { choice=null; }
  const clarity=clarityTracker(window,document);
  let enabled = false;
  let lastPage = null;
  let entryContextUsed = false;
  // Keep the entry context before the visitor browses to another route or accepts analytics.
  const entryPage = publicPageLocation(window.location);
  const entryCampaign = window.location.search ||
    (window.location.hash.includes('?') ? `?${window.location.hash.split('?').slice(1).join('?')}` : '');
  const entryPlatform = visitPlatform(entryCampaign, document.referrer);
  const entrySource = entryPlatform ? 'social' : visitSource(document.referrer, window.location.origin);
  const campaignId = new URLSearchParams(entryCampaign).get('utm_campaign');
  const entryCampaignId = /^(?:tg-vlc-0[1-5]|tg-es-01)-w1$/.test(campaignId || '') && entryPlatform === 'telegram'
    ? campaignId : null;

  let campaignSent=false;
  async function sendTelemetry(endpoint,payload) {
    for(let i=0;i<3;i++) {
      if(!enabled || isInternalBrowser()) return false;
      try {
        const response=await window.fetch('/api/telemetry/'+endpoint,{method:'POST',
          credentials:'same-origin',keepalive:true,headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload())});
        if(response.ok) {
          if(endpoint==='actions') return true;
          const result=await response.json?.();
          return !result?.owner && result?.accepted!==false;
        }
        if(response.status<500) return false;
      } catch { /* Retry only the same visit/event IDs while consent is active. */ }
      if(i<2) await new Promise(resolve=>window.setTimeout(resolve,500*(i+1)));
    }
    return false;
  }
  function enable() {
    if (enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, { send_page_view: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.append(script);
    clarity.start();
  }

  function anonymousCartId() {
    try {
      let id = localStorage.getItem(CART_ID_KEY);
      if (!validCartId(id)) {
        id = crypto.randomUUID();
        localStorage.setItem(CART_ID_KEY, id);
      }
      return id;
    } catch { return null; }
  }

  function visitSession(campaignId) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try { return takeVisitSession(globalThis[name], Date.now(), () => crypto.randomUUID(), campaignId); }
      catch { /* Try the other available storage */ }
    }
    return { id: crypto.randomUUID(), isNew: true };
  }

  let depth=0, current, timer, lastInput=Date.now(), tick=Date.now();
  function flush() {
    const batch=current;
    if (!enabled || !batch?.events.length) return;
    const items=batch.events.splice(0,30);
    void batch.ready.then(async allowed=>{
      if (!enabled || !allowed || isInternalBrowser()) return;
      await sendTelemetry('actions',()=>({cartId:batch.cartId,visitId:batch.id,
        events:items.map(({when,...item})=>({...item,age:Math.min(60000,Date.now()-when)}))}));
    }).catch(()=>{});
  }
  function track(kind,{sku,qty,detail}={}) {
    try {
      if (!enabled || isInternalBrowser()) return;
      const page=publicPageLocation(window.location);
      if (!page) return;
      if (kind!=='active' || Date.now()-lastInput<30000) reportVisit(page);
      if (!current) return;
      const url=new URL(page);
      current.events.push({id:crypto.randomUUID(),kind,sku,qty,detail,page:url.pathname+url.hash,when:Date.now()});
      if (current.events.length>=30 || kind==='add_payment_info') flush();
      else if (!timer && window.setTimeout) timer=window.setTimeout(()=>{timer=null;flush();},1800);
    } catch { /* Analytics must never interrupt shopping */ }
  }
  function reportVisit(page) {
    const isEntry = !entryContextUsed;
    entryContextUsed = true;
    const session = visitSession(isEntry ? entryCampaignId : null);
    if (session.id===current?.id || typeof window.fetch !== 'function') return;
    flush();
    lastPage=null;
    const publicUrl = new URL(isEntry ? (entryPage || page) : page);
    const ua=window.navigator?.userAgent || '';
    const browser=/Telegram/i.test(ua)?'Telegram':/Instagram/i.test(ua)?'Instagram':
      /Edg/i.test(ua)?'Edge':/Firefox|FxiOS/i.test(ua)?'Firefox':/Chrome|CriOS/i.test(ua)?'Chrome':
      /Safari/i.test(ua)?'Safari':'other';
    const visit = { page: publicUrl.pathname+publicUrl.hash,
      source: isEntry ? entrySource : 'direct',
      platform: isEntry ? entryPlatform : null,
      campaignId: isEntry ? entryCampaignId : null,
      cartId: anonymousCartId(), visitId: session.id, timeline:true, language,browser,
      device:window.innerWidth<700?'mobile':window.innerWidth<1050?'tablet':'desktop' };
    const ready=sendTelemetry('visit',()=>visit);
    current={id:session.id,cartId:visit.cartId,events:[],ready};
    tick=lastInput=Date.now();
  }
  function activity() {
    const now=Date.now();
    const seconds=Math.floor((Math.min(now,lastInput+30000)-tick)/1000);
    if (enabled && current && seconds>0 && seconds<=30) track('active',{qty:seconds});
    tick=now;
  }
  for(const name of ['pointerdown','scroll','keydown']) window.addEventListener(name,()=>{
    if (!enabled) return;
    if (Date.now()-lastInput>30000) tick=Date.now();
    lastInput=Date.now();
  },{passive:true});
  window.setInterval?.(()=>{if(document.visibilityState==='visible') activity();},15000);
  window.addEventListener('scroll',()=>{
    if(!enabled || !current) return;
    const distance=document.documentElement.scrollHeight-window.innerHeight;
    if(distance<=0) return;
    const next=Math.min(100,Math.floor(window.scrollY/distance*4)*25);
    if(next>depth){depth=next;track('depth',{qty:depth});}
  },{passive:true});
  document.addEventListener?.('click',e=>{
    if(!enabled) return;
    const page=publicVisitPath(window.location.pathname,window.location.hash);
    if (page && telegramVisitPage(page)) {
      const root=document.documentElement;
      const cell=heatCell(e,root.clientWidth,root.scrollHeight,window.scrollY);
      if (cell) track('heat',cell);
    }
    const href=e.target.closest?.('a')?.getAttribute('href')||'';
    const channel=/^https:\/\/wa\.me\//i.test(href)?'WhatsApp':/^https:\/\/t\.me\//i.test(href)?'Telegram':
      /^tel:/i.test(href)?'Телефон':/^mailto:/i.test(href)?'Email':'';
    if(channel) track('contact',{detail:channel});
  },true);
  window.addEventListener('pagehide',()=>{activity();flush();});
  window.addEventListener('storage',e=>{
    if (e.key===CONSENT_KEY && e.newValue!=='accepted') { enabled=false; current=null; clarity.stop(true); }
  });
  function visitId(){
    if(!enabled) return null;
    const page=publicPageLocation(window.location);
    if(page) reportVisit(page);
    flush();
    return current?.id;
  }
  function pageView() {
    if (!enabled) return;
    const page = publicPageLocation(window.location);
    if (!page) return;
    reportVisit(page);
    if (page === lastPage) return;
    depth=0;
    lastPage = page;
    track('page');
    const campaign=campaignSent ? {} : campaignFields(entryPlatform,entryCampaignId,entryCampaign);
    campaignSent=true;
    window.gtag('event', 'page_view', { page_location: page, page_title: 'CatManDog', ...campaign });
  }

  window.addEventListener('pageshow', pageView);
  document.addEventListener?.('visibilitychange', () => {
    if (document.visibilityState === 'visible') { tick=lastInput=Date.now(); pageView(); }
    else {activity();flush();}
  });

  panel.hidden = choice === 'accepted' || choice === 'rejected';
  if (choice === 'accepted') enable();
  settings.addEventListener('click', () => { panel.hidden = false; panel.querySelector('[data-analytics-accept]').focus(); });
  panel.querySelector('[data-analytics-accept]').addEventListener('click', () => {
    choice = 'accepted';
    try { localStorage.setItem(expandedKey,'yes'); } catch {}
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* No persistent storage */ }
    panel.hidden = true;
    enable();
    pageView();
    if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function')
      window.dispatchEvent(new CustomEvent('catmandog:analytics-consent', { detail: { accepted: true } }));
  });
  panel.querySelector('[data-analytics-reject]').addEventListener('click', () => {
    let previousId = null;
    try { previousId = localStorage.getItem(CART_ID_KEY); } catch {}
    choice = 'rejected';
    clarity.stop(true);
    current=null;
    try { localStorage.removeItem(expandedKey); } catch {}
    const wasEnabled = enabled;
    enabled = false;
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* No persistent storage */ }
    try { localStorage.removeItem?.(VISIT_SESSION_KEY); } catch {}
    try { sessionStorage.removeItem?.(VISIT_SESSION_KEY); } catch {}
    panel.hidden = true;
    const pending = [];
    if (validCartId(previousId)) pending.push(window.fetch('/api/telemetry/visit', {
      method: 'DELETE', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartId: previousId }) }).catch(() => {}));
    if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function')
      window.dispatchEvent(new CustomEvent('catmandog:analytics-consent', {
        detail: { accepted: false, waitUntil: promise => pending.push(promise) }
      }));
    if (wasEnabled) {
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.trim().split('=')[0];
        if (!/^_ga(?:_|$)/.test(name)) continue;
        document.cookie = `${name}=; Max-Age=0; Path=/`;
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.catmandog.es`;
      }
      void Promise.allSettled(pending).then(() => window.location.reload());
    }
  });
  window.addEventListener('catmandog:commerce', ({ detail }) => {
    if (!enabled || !COMMERCE_EVENTS.has(detail?.event)) return;
    if (detail.event === 'purchase' &&
        (typeof detail.ecommerce?.transaction_id !== 'string' ||
          !Number.isFinite(detail.ecommerce?.value))) return;
    const items = detail.ecommerce?.items;
    if (!Array.isArray(items) || !items.length) return;
    if (!['view_item_list','purchase'].includes(detail.event)) {
      const line=['select_item','view_item','add_to_cart','remove_from_cart'].includes(detail.event);
      track(detail.event,line?{sku:items[0]?.item_id,qty:items[0]?.quantity}:{});
    }
    const cleanItems = items.map(item => ({
      item_id: item.item_id, item_name: item.item_name, item_brand: item.item_brand,
      item_category: item.item_category, item_category2: item.item_category2,
      quantity: item.quantity, ...(Number.isFinite(item.price) ? { price: item.price } : {})
    }));
    window.gtag('event', detail.event, {
      currency: 'EUR', items: cleanItems,
      ...(typeof detail.ecommerce.item_list_id === 'string' ? { item_list_id: detail.ecommerce.item_list_id } : {}),
      ...(detail.event === 'purchase' && typeof detail.ecommerce.transaction_id === 'string'
        && Number.isFinite(detail.ecommerce.value)
        ? { transaction_id: detail.ecommerce.transaction_id, value: detail.ecommerce.value,
          ...(Number.isFinite(detail.ecommerce.shipping) ? { shipping: detail.ecommerce.shipping } : {}) }
        : {})
    });
  });
  window.addEventListener('catmandog:journal-analytics', ({ detail }) => {
    if (!enabled) return;
    const values = {
      journal_checklist_complete: ['0', '1', 'food-order'], journal_profile_open: ['profile'],
      journal_calendar_download: ['recheck'], journal_feedback: ['yes', 'no', 'question'],
      journal_next_step: ['catalog', 'product', 'article']
    };
    if (!journalIds.includes(detail?.articleId) || !Object.hasOwn(values, detail?.name) || !values[detail.name].includes(detail.value)) return;
    window.gtag('event', detail.name, { article_id: detail.articleId, journal_action: detail.value });
  });
  window.addEventListener('catmandog:account-analytics', ({ detail }) => {
    if (!enabled || !['sign_up', 'login'].includes(detail?.event)) return;
    if (!['email', 'google'].includes(detail?.method)) return;
    window.gtag('event', detail.event, { method: detail.method });
  });
  return { pageView, track, visitId, beforeRender() {
    if (!clarityPage(window.location)) clarity.stop();
  } };
}
