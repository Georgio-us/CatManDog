import assert from 'node:assert/strict';
import test from 'node:test';
import { rememberProductOrigin, productOrigin, requestProductReturn,
  takeProductReturnScroll, browserProductReturn } from '../product-return.js';

const storage = () => {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key) };
};

test('product opened from a collection returns to that collection at its former scroll position', () => {
  const session = storage();
  rememberProductOrigin('yagu-7815320', { url: '/#/picks/cat', path: '/picks/cat',
    scrollY: 1180 }, session);
  const origin = productOrigin('yagu-7815320', session);
  assert.equal(origin?.url, '/#/picks/cat');
  assert.equal(productOrigin('rc-sterilised', session), null);
  requestProductReturn(origin, session);
  assert.equal(takeProductReturnScroll('/#/catalog', session), null);
  assert.equal(takeProductReturnScroll('/#/picks/cat', session), 1180);
  assert.equal(takeProductReturnScroll('/#/picks/cat', session), null);
});

test('product return never saves an external destination', () => {
  const session = storage();
  rememberProductOrigin('yagu-7815320', { url: '//example.com', path: '/picks/cat',
    scrollY: 20 }, session);
  assert.equal(productOrigin('yagu-7815320', session), null);
});

test('browser Back can restore the home catalog filters and scroll after a fresh document load', () => {
  const session = storage();
  const home = { pet: 'cat', group: 'wet', brand: 'Leonardo', price: '', feature: '', visible: 16 };
  rememberProductOrigin('leonardo-kitten', { url: '/', path: '/', scrollY: 2340, home }, session);
  assert.equal(browserProductReturn('/', 'navigate', session), null);
  assert.deepEqual(browserProductReturn('/', 'back_forward', session)?.home, home);
  assert.equal(browserProductReturn('/', 'back_forward', session)?.scrollY, 2340);
  assert.equal(browserProductReturn('/catalogo', 'back_forward', session), null);
  requestProductReturn(productOrigin('leonardo-kitten', session), session);
  assert.deepEqual(browserProductReturn('/', 'navigate', session)?.home, home);
});

import { claimOrigin, sourceTrail, anchorScroll } from '../product-return.js';
import { JSDOM } from 'jsdom';

test('a visit from home has one contextual link and unrelated direct entries do not reuse it',()=>{
  const session=storage();
  const home={label:'Главная',href:'/ru/'},current={label:'Корм'};
  rememberProductOrigin('food',{url:'/ru/#home-catalog',path:'/',scrollY:900},session);
  const from=claimOrigin('food',null,'/ru/',session);
  assert.deepEqual(sourceTrail(from,home,current),[{label:'Главная',href:'/ru/#home-catalog',returnIndex:0},current]);
  assert.equal(claimOrigin('food',null,'/ru/',session),null);
  assert.equal(claimOrigin('food',from,'',session),from);
  rememberProductOrigin('food',{url:'/ru/ofertas',path:'/ofertas'},session);
  assert.equal(claimOrigin('food',null,'',session),null);
});

test('gift and offer parents preserve the real home section and filtered source',()=>{
  const source={path:'/catalog',url:'/catalogo?pet=dog&shown=48',label:'Catálogo',
    parents:[{path:'/',url:'/#home-catalog',scrollY:420}]};
  const items=sourceTrail(source,{href:'/',label:'Inicio'},{label:'Mini'});
  assert.deepEqual(items.map(i=>i.href),['/#home-catalog','/catalogo?pet=dog&shown=48',undefined]);
});

test('relative anchor compensates for layout change and falls back when a card disappears',()=>{
  const {window}=new JSDOM('<a href="/p"></a><a href="/p"></a>');
  const card=window.document.links[1];
  card.getBoundingClientRect=()=>({top:1700});
  card.getClientRects=()=>[{}];
  const saved={anchor:{key:'/p',index:1,top:200},scrollY:1180};
  assert.equal(anchorScroll(saved,window.document,50),1550);
  card.remove();
  assert.equal(anchorScroll(saved,window.document,50),1180);
  window.close();
});
