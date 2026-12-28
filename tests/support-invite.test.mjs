import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { mountSupport } from '../support-chat.js';

test('chat hint waits for 15 visible seconds, stays closed and does not repeat', t => {
  const {window}=new JSDOM('<div class="footer"></div>', {url:'https://example.test/ru/',pretendToBeVisual:true});
  const {document,sessionStorage,localStorage,location}=window;
  const previous={};
  for(const [key,value] of Object.entries({window,document,sessionStorage,localStorage,location})) {
    previous[key]=globalThis[key];
    globalThis[key]=value;
  }
  t.after(()=>{window.close();Object.assign(globalThis,previous);});
  let now=0;
  t.mock.method(performance,'now',()=>now);
  t.mock.timers.enable({apis:['setTimeout']});
  const advance=ms=>{now+=ms;t.mock.timers.tick(ms);};
  const visible=value=>{
    Object.defineProperty(document,'hidden',{value:!value,configurable:true});
    document.dispatchEvent(new window.Event('visibilitychange'));
  };
  mountSupport('ru');
  assert.equal(document.querySelector('#shop-chat form input'),null);
  const contacts=document.querySelector('#shop-chat details');
  assert.equal(contacts.open,false);
  assert.ok(contacts.querySelector('a[href^="https://wa.me/"]'));
  const hint=document.querySelector('.help-invite');
  document.querySelector('.help-open').getClientRects=()=>[{}];
  advance(6000);
  visible(false);
  advance(30000);
  visible(true);
  advance(8999);
  assert.equal(hint.hidden,true);
  advance(1);
  assert.equal(hint.hidden,false);
  assert.equal(document.querySelector('dialog').open,false);
  advance(10000);
  assert.equal(hint.hidden,true);
  visible(false);
  visible(true);
  advance(15000);
  assert.equal(hint.hidden,true);
});
