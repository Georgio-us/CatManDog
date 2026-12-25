import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { mountGiftSlider } from '../gift-slider.js';
import { homePromotions } from '../home-shortcuts.js';
import { seoDocument } from '../server/seo.js';

test('gift slider keeps buttons, links and dots in sync and stops after interaction', () => {
  const {window} = new JSDOM(homePromotions(()=>'', 'ru'), {pretendToBeVisual:true});
  const group = window.document.querySelector('.gift-switcher');
  let tick;
  window.setInterval = fn => { tick = fn; return 1; };
  window.clearInterval = () => { tick = undefined; };
  const dispose = mountGiftSlider(group);
  function check(pet) {
    assert.equal(group.querySelector('[data-gift-slide]:not([hidden])').dataset.giftSlide,pet);
    assert.equal(group.querySelector('[data-gift-switch][aria-pressed=true]').dataset.giftSwitch,pet);
    assert.equal(group.querySelector('[data-gift-dot][aria-pressed=true]').dataset.giftDot,pet);
  }
  check('cat');
  tick();
  check('dog');
  group.querySelector('[data-gift-dot=cat] svg').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
  check('cat');
  assert.equal(tick,undefined);
  group.querySelector('[data-gift-switch=dog]').click();
  check('dog');
  dispose();
  window.close();
});

test('gift trail follows the localized gift collection and skips general catalog', async () => {
  for (const prefix of ['', '/ru', '/uk']) for (const pet of ['gatos','perros']) {
    const path = prefix+'/regalos/'+pet;
    const html = await seoDocument(path);
    const main = html.split('<main')[1].split('</main>')[0];
    assert.doesNotMatch(main,/giftbox-other-set/);
    const links = [...main.matchAll(/class="giftbox-landing-card" href="([^"]+)"/g)];
    assert.equal(links.length,2);
    for (const [,url] of links) {
      const nav = (await seoDocument(url)).split('<nav class="product-navigation">')[1].split('</nav>')[0];
      assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),[prefix+'/',path,path]);
    }
  }
});

test('gift rotation ends on the cat after showing both sets',()=>{
  const {window}=new JSDOM(homePromotions(()=>'', 'ru'),{pretendToBeVisual:true});
  const group=window.document.querySelector('.gift-switcher');
  let tick;
  window.setInterval=fn=>{tick=fn;return 1;};
  window.clearInterval=()=>{tick=null;};
  const dispose=mountGiftSlider(group);
  tick();
  tick();
  assert.equal(tick,null);
  assert.equal(group.querySelector('[data-gift-slide]:not([hidden])').dataset.giftSlide,'cat');
  dispose();
  window.close();
});
