import test from 'node:test';
import assert from 'node:assert/strict';
import { clarityPage, consentCopy, installAnalytics, publicPageLocation, takeVisitSession, VISIT_IDLE_MS, visitSource,
  visitPlatform } from '../analytics-consent.js';
import { INTERNAL_BROWSER_KEY, isInternalBrowser, markInternalBrowser } from '../analytics-audience.js';
import { visitAlertText } from '../server/telegram.js';

test('one browser keeps a visit across tabs and pages, but a return after 15 minutes is new', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value) };
  let sequence = 0;
  const createId = () => `241c5edb-152a-4788-9053-e880270a023${++sequence}`;
  const first = takeVisitSession(storage, 1000, createId, 'tg-vlc-01-w1');
  const catalog = takeVisitSession(storage, 1100, createId);
  const anotherTab = takeVisitSession(storage, 2000, createId);
  assert.equal(first.isNew, true);
  assert.deepEqual(catalog, { id: first.id, isNew: false });
  assert.deepEqual(anotherTab, { id: first.id, isNew: false });
  const returnVisit = takeVisitSession(storage, 2000 + 15 * 60 * 1000, createId);
  assert.equal(returnVisit.isNew, true);
  assert.notEqual(returnVisit.id, first.id);
  assert.equal(VISIT_IDLE_MS < 15 * 60 * 1000, true);
});

test('staff browser marker persists without storing an identity', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.equal(isInternalBrowser(storage), false);
  assert.equal(markInternalBrowser(storage), true);
  assert.deepEqual([...values], [[INTERNAL_BROWSER_KEY, '1']]);
  assert.equal(isInternalBrowser(storage), true);
});

test('marked staff browser does not load analytics or announce visits', () => {
  const previous = { document: globalThis.document, window: globalThis.window,
    localStorage: globalThis.localStorage };
  const panel = { hidden: false };
  const settings = { hidden: false };
  const scripts = [];
  globalThis.document = { querySelector: selector => ({ '#analytics-consent': panel,
    '#analytics-settings': settings })[selector], head: { append: script => scripts.push(script) } };
  globalThis.window = { location: { origin: 'https://catmandog.es', pathname: '/', hash: '' },
    fetch() { throw new Error('Internal visit must not be sent'); } };
  globalThis.localStorage = { getItem: key => key === INTERNAL_BROWSER_KEY ? '1' : 'accepted' };
  try {
    installAnalytics('es').pageView();
    assert.equal(panel.hidden, true);
    assert.equal(settings.hidden, true);
    assert.equal(scripts.length, 0);
    assert.equal(globalThis.window.dataLayer, undefined);
  } finally {
    globalThis.document = previous.document;
    globalThis.window = previous.window;
    globalThis.localStorage = previous.localStorage;
  }
});

test('analytics page locations omit searches and private routes', () => {
  const location = { origin: 'https://catmandog.es', pathname: '/catalogo/gatos/pienso-seco', hash: '', search: '?q=private' };
  assert.equal(publicPageLocation(location), 'https://catmandog.es/catalogo/gatos/pienso-seco');
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/product/leonardo-1?ref=email' }), 'https://catmandog.es/#/product/leonardo-1');
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/cart' }), 'https://catmandog.es/#/cart');
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/checkout?promo=SECRET' }), 'https://catmandog.es/#/checkout');
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/account/register?return=checkout' }), 'https://catmandog.es/#/account/register');
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/account?pet=Leo' }), null);
  assert.equal(publicPageLocation({ ...location, pathname: '/catalogo', hash: '#/account?pet=Leo' }), null);
  assert.equal(publicPageLocation({ ...location, pathname: '/', hash: '#/support?order=CMD-001' }), null);
  assert.equal(publicPageLocation({ ...location, pathname: '/producto/leonardo-adult', hash: '' }), 'https://catmandog.es/producto/leonardo-adult');
  assert.equal(visitSource('https://www.google.es/search?q=private', location.origin), 'search');
  assert.equal(visitSource('https://www.instagram.com/catmandog', location.origin), 'social');
  assert.equal(visitSource('https://catmandog.es/catalogo', location.origin), 'internal');
  assert.equal(visitSource('', location.origin), 'direct');
  assert.equal(visitPlatform('?utm_source=instagram&utm_campaign=launch', ''), 'instagram');
  assert.equal(visitPlatform('?utm_source=telegram&utm_campaign=tg-vlc-01-w1', ''), 'telegram');
  assert.equal(visitPlatform('', 'https://t.me/example'), 'telegram');
  assert.equal(visitPlatform('', 'https://l.instagram.com/'), 'instagram');
  assert.equal(visitPlatform('', ''), null);
  assert.equal(consentCopy('es').reject, 'Rechazar');
  assert.equal(consentCopy('ru').accept, 'Принять');
});

test('public entry paths survive browser tracking and Telegram formatting across languages', () => {
  const origin = 'https://catmandog.es';
  const pages = [
    ['/ru', '/ru/'], ['/uk/', '/uk/'],
    ['/ru/producto/uniko-tofu-cat-litter-18l?variant=private', '/ru/producto/uniko-tofu-cat-litter-18l'],
    ['/uk/producto/uniko-tofu-cat-litter-18l', '/uk/producto/uniko-tofu-cat-litter-18l'],
    ['/valencia/comida-para-gatos', '/valencia/comida-para-gatos'],
    ['/ru/valencia/comida-para-gatos#cat-food-products', '/ru/valencia/comida-para-gatos'],
    ['/uk/catalogo/gatos/comida/royal-canin-kitten#cat-food-wet', '/uk/catalogo/gatos/comida/royal-canin-kitten'],
    ['/ru/zhurnal/kak-vybrat-korm-dlya-koshki', '/ru/zhurnal/kak-vybrat-korm-dlya-koshki'],
    ['/uk/recogida', '/uk/recogida'],
    ['/uk/#/product/leonardo-1?ref=private', '/uk/#/product/leonardo-1']
  ];
  for (const [location, expected] of pages) {
    const url = publicPageLocation(new URL(origin + location));
    assert.equal(url, origin + expected, location);
    const { pathname, hash } = new URL(url);
    assert.ok(visitAlertText({ page: pathname + hash }).includes(`Первая страница: ${expected}\n`), location);
  }
  for (const path of ['/ru/#/account?pet=private', '/uk/catalogo?email=private', '/uk/admin', '//external.example']) {
    assert.match(visitAlertText({ page: path }), /Первая страница: неизвестна/);
  }
});

test('Google tag and commerce events start only after acceptance; rejected visits stay local', async () => {
  const previous = { document: globalThis.document, window: globalThis.window,
    localStorage: globalThis.localStorage, sessionStorage: globalThis.sessionStorage };
  const listeners = {};
  const scripts = [];
  const values = new Map();
  const sessionValues = new Map();
  const visitRequests = [];
  const element = () => ({ textContent: '', listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; }, focus() {} });
  const title = element(), description = element(), privacy = element();
  const accept = element(), reject = element(), settings = element();
  const panel = { hidden: true, querySelector(selector) {
    return { h2: title, p: description, a: privacy,
      '[data-analytics-accept]': accept, '[data-analytics-reject]': reject }[selector];
  } };
  let reloads = 0;
  globalThis.document = {
    addEventListener() {}, cookie: '', referrer: 'https://www.google.es/search?q=private', head: { append(script) { scripts.push(script); } },
    createElement() { return {}; },
    querySelector(selector) { return { '#analytics-consent': panel, '#analytics-settings': settings }[selector]; }
  };
  globalThis.window = {
    location: { origin: 'https://catmandog.es', pathname: '/ru/valencia/comida-para-gatos', hash: '#cat-food-products', reload() { reloads++; } },
    fetch(url, options) { visitRequests.push({ url, options }); return Promise.resolve({ ok: true }); },
    addEventListener(type, fn) { listeners[type] = fn; }
  };
  globalThis.localStorage = {
    getItem(key) { return values.get(key) ?? null; }, setItem(key, value) { values.set(key, value); }
  };
  globalThis.sessionStorage = {
    getItem(key) { return sessionValues.get(key) ?? null; },
    setItem(key, value) { sessionValues.set(key, value); }
  };
  try {
    const analytics = installAnalytics('ru');
    assert.equal(panel.hidden, false);
    assert.equal(scripts.length, 0);
    analytics.pageView();
    assert.equal(visitRequests.length, 0);
    listeners['catmandog:commerce']({ detail: { event: 'add_to_cart', ecommerce: { items: [{ item_id: 'sku', email: 'private@example.com' }] } } });
    listeners['catmandog:account-analytics']({ detail: { event: 'login', method: 'email' } });
    assert.equal(globalThis.window.dataLayer, undefined);

    reject.listeners.click();
    assert.equal(values.get('catmandog-analytics-consent-v1'), 'rejected');
    assert.equal(scripts.length, 0);
    assert.equal(visitRequests.length, 0);
    settings.listeners.click();
    globalThis.window.location.hash = '#/product/leonardo-1';
    accept.listeners.click();
    assert.equal(values.get('catmandog-analytics-consent-v1'), 'accepted');
    assert.equal(scripts.length, 2);
    assert.equal(scripts[1].src,'https://www.clarity.ms/tag/zy63uc04ya');
    assert.deepEqual([...window.clarity.q[0]],['consentv2',{ad_Storage:'denied',analytics_Storage:'granted'}]);
    assert.equal(visitRequests.length, 1);
    assert.equal(visitRequests[0].url, '/api/telemetry/visit');
    assert.equal(visitRequests[0].options.method, 'POST');
    const visit = JSON.parse(visitRequests[0].options.body);
    assert.equal(visit.page, '/ru/valencia/comida-para-gatos');
    assert.match(visitAlertText(visit), /Первая страница: \/ru\/valencia\/comida-para-gatos/);
    assert.equal(visit.source, 'search');
    assert.equal(visit.platform, null);
    assert.match(visit.cartId, /^[a-f0-9-]{36}$/);
    assert.match(visit.visitId, /^[a-f0-9-]{36}$/);
    assert.equal(values.get('catmandog-observed-cart-v1'), visit.cartId);
    globalThis.window.location.hash = '#/product/leonardo-1';
    analytics.pageView();
    assert.equal(visitRequests.length, 1);
    assert.match(scripts[0].src, /^https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-/);
    listeners['catmandog:commerce']({ detail: { event: 'add_to_cart', ecommerce: { items: [{ item_id: 'sku', email: 'private@example.com', price: 12 }] } } });
    listeners['catmandog:account-analytics']({ detail: { event: 'sign_up', method: 'email', email: 'private@example.com' } });
    listeners['catmandog:commerce']({ detail: { event: 'purchase', ecommerce: {
      transaction_id: 'CMD-10001', value: 12, shipping: 3.99,
      items: [{ item_id: 'sku', item_name: 'Food', quantity: 1, price: 12, email: 'private@example.com' }] } } });
    const commands = globalThis.window.dataLayer.map(args => [...args]);
    assert.deepEqual(commands[0].slice(0,2), ['consent','default']);
    assert.equal(commands[0][2].analytics_storage, 'denied');
    assert.equal(commands.some(args => args[0] === 'event' && args[1] === 'page_view'), true);
    assert.equal(commands.some(args => args[0] === 'event' && args[1] === 'add_to_cart'), true);
    assert.equal(commands.some(args => args[0] === 'event' && args[1] === 'sign_up' && args[2].method === 'email'), true);
    const purchase = commands.find(args => args[0] === 'event' && args[1] === 'purchase');
    assert.equal(purchase[2].transaction_id, 'CMD-10001');
    assert.equal(purchase[2].value, 12);
    assert.equal(purchase[2].shipping, 3.99);
    assert.equal(JSON.stringify(commands).includes('private@example.com'), false);

    const sent=window.fetch;
    let failed=false;
    window.setTimeout=fn=>queueMicrotask(fn);
    window.fetch=(url,options)=>{
      if(!failed && url.endsWith('/actions')){
        failed=true;
        visitRequests.push({url,options});
        return Promise.resolve({ok:false,status:503});
      }
      return sent(url,options);
    };
    assert.equal(analytics.visitId(),visit.visitId);
    await new Promise(resolve => setImmediate(resolve));
    const attempt=visitRequests.splice(1,1)[0];
    assert.equal(failed,true);
    assert.deepEqual(JSON.parse(attempt.options.body).events.map(e=>e.id),
      JSON.parse(visitRequests[1].options.body).events.map(e=>e.id));
    const actions=visitRequests.splice(1,1)[0];
    assert.equal(actions.url,'/api/telemetry/actions');
    const events=JSON.parse(actions.options.body).events;
    assert.deepEqual(events.map(x=>x.kind),['page','add_to_cart']);
    assert.equal(events.at(-1).sku,'sku');
    assert.doesNotMatch(actions.options.body,/private@example|CMD-10001/);
    reject.listeners.click();
    assert.equal(analytics.visitId(),null);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(reloads, 1);
    assert.deepEqual([...window.clarity.q.at(-2)],['consentv2',{ad_Storage:'denied',analytics_Storage:'denied'}]);
    assert.equal(window.clarity.q.at(-1)[0],'stop');
    assert.equal(visitRequests[1].url, '/api/telemetry/visit');
    assert.equal(visitRequests[1].options.method, 'DELETE');
    assert.equal(JSON.parse(visitRequests[1].options.body).cartId, visit.cartId);
    assert.equal(values.get('catmandog-analytics-consent-v1'), 'rejected');
  } finally {
    globalThis.document = previous.document;
    globalThis.window = previous.window;
    globalThis.localStorage = previous.localStorage;
    globalThis.sessionStorage = previous.sessionStorage;
  }
});

test('Clarity stays on production storefront routes without private pages or search terms',()=>{
  const allowed=path=>clarityPage(new URL(path,'https://catmandog.es'));
  for(const path of ['/','/ru/','/uk/catalogo','/producto/test','/regalos/gatos','/?utm_source=telegram'])
    assert.equal(allowed(path),true,path);
  for(const path of ['https://staging.catmandog.es/','/admin/','/#/cart','/ru/#/account/login',
    '/#/checkout','/#/checkout/confirmation','/catalogo?q=private','/#/catalog?pet=cat&q=private'])
    assert.equal(allowed(path),false,path);
});

test('campaign fields keep approved sources without copying arbitrary query values', async ()=>{
  const {campaignFields}=await import('../analytics-consent.js');
  assert.deepEqual(campaignFields('telegram','tg-vlc-05-w1',''),{
    campaign_source:'telegram',campaign_medium:'paid_social',campaign_name:'tg-vlc-05-w1'});
  assert.equal(campaignFields('telegram','tg-es-01-w1','').campaign_medium,'organic_social');
  assert.deepEqual(campaignFields('instagram',null,'?utm_source=ig&utm_medium=social&utm_campaign=private'),{
    campaign_source:'instagram',campaign_medium:'social'});
  assert.deepEqual(campaignFields('telegram','private','?utm_medium=private'),{});
  assert.equal(publicPageLocation({origin:'https://catmandog.es',pathname:'/',hash:'#/checkout/preview?private=1'}),'https://catmandog.es/#/checkout/preview');
});
