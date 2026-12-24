import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {heatCell} from '../analytics-consent.js';
import {sanitizeAction,heatmap} from '../server/timeline.js';

test('heatmap stores coarse public clicks only',async()=>{
  const {document}=new JSDOM('<main><a class="product-card">private</a><input><form><button></button></form></main>').window;
  const click=selector=>heatCell({detail:1,target:document.querySelector(selector),clientX:119,clientY:99},120,200,100);
  assert.deepEqual(click('a'),{qty:239,detail:'card'});
  assert.equal(click('input'),null);
  assert.equal(click('button'),null);
  const event={id:crypto.randomUUID(),kind:'heat',page:'/ru/catalogo',...click('a')};
  assert.deepEqual(sanitizeAction({...event,sku:'private',value:'private'}),{...event,age:0});
  for(const patch of [{page:'/#/checkout'},{page:'/#/cart'},{page:'/#/account/login'},{page:'/?q=private'},
    {detail:'private'},{qty:-1},{qty:240},{qty:2.5}]) assert.equal(sanitizeAction({...event,...patch}),null);
  assert.deepEqual(await heatmap({query:async()=>({rows:[{page:'/'},{page:'/#/cart'}]})}),{rows:[{page:'/'}]});
});

test('grid and scroll totals follow device filter and distinguish empty data',()=>{
  const source=readFileSync(new URL('../admin/admin.js',import.meta.url),'utf8');
  const render=Function('escape','return '+source.slice(source.indexOf('function renderHeatmap(')))(String);
  const host=new JSDOM('<main></main>').window.document.querySelector('main');
  render(host,[{zone:'depth',cell:75,page:'/',device:'mobile',n:3},
    {zone:'depth',cell:0,page:'/',device:'desktop',n:2},{zone:'hero',cell:0,page:'/',device:'mobile',n:4}]);
  assert.equal(host.querySelectorAll('.heat-grid span').length,240);
  assert.equal(host.querySelector('.heat-grid span').textContent,'4');
  assert.deepEqual([...host.querySelectorAll('meter')].map(m=>m.value),[3,3,3,0,4]);
  const device=host.querySelectorAll('select')[1];
  device.value='desktop';
  device.onchange();
  assert.match(host.textContent,/Кликов на карте пока нет/);
  assert.match(host.textContent,/Сессии · 2/);
});
