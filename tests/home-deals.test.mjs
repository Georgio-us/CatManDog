import { offersPage } from '../sku-offers.js';
import { homePromotions } from '../home-shortcuts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { homeDeals,mountDeals } from '../home-deals.js';
const fountain={variant_id:'heybopet-hb-pwfs-s30s-white',product_id:'heybopet-hb-pwfs-s30s',
  deliveryAvailable:true,availableForCart:true,priceCents:4667,regularPriceCents:5490,offerPercent:15,
  variant_image_path:'https://img.catmandog.es/assets/test.webp'};
const food={...fountain,variant_id:'orijen-kitten-340g',product_id:'orijen-kitten',offerPercent:10};
function render(rows,lang='ru'){
  const {window}=new JSDOM(homeDeals(rows,lang,()=>''),{pretendToBeVisual:true});
  return window.document.querySelector('.home-deals');
}
test('promos link to localized exact packs, using catalog offer prices',()=>{
  for(const lang of ['ru','es','uk']){
    const root=render([food,fountain],lang), prefix=lang==='es'?'':'/'+lang;
    assert.equal(root.querySelector('.deal-bar a').getAttribute('href'),prefix+'/ofertas');
    assert.equal(root.querySelector('[data-deal]').getAttribute('href'),
      prefix+'/producto/heybopet-besprovodnoi-fontan-3-l?variant='+fountain.variant_id);
    assert.equal(root.querySelector('[data-deal] .deal-details').textContent.trim(),
      {ru:'Подробнее',uk:'Докладніше',es:'Ver detalles'}[lang]);
    assert.equal(root.querySelector('.deal-bar a').textContent.trim(),
      {ru:'Смотреть все акционные предложения',uk:'Переглянути всі акційні пропозиції',es:'Ver todas las ofertas'}[lang]);
    assert.match(root.textContent,/46,67/);
  }
  assert.equal(render([{...fountain,availableForCart:false},{...food,offerPercent:null}]),null);
  const single=render([{...fountain,offerPercent:null,priceCents:5490}]);
  assert.equal(single.querySelector('s,button,b'),null);
  assert.equal(single.querySelector('.deal-bar a').getAttribute('href'),'/ru/catalogo');
});
test('rotation is 1500 ms, pauses on selection, stops on disposal and respects reduced motion',()=>{
  const root=render([food,fountain]), win=root.ownerDocument.defaultView;
  let tick;
  win.setInterval=(cb,ms)=>{assert.equal(ms,1500);tick=cb;return 1;};
  win.clearInterval=()=>{tick=null;};
  const dispose=mountDeals(root);
  tick();
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,food.variant_id);
  root.querySelector('[data-deal-index]').click();
  assert.equal(tick,null);
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,fountain.variant_id);
  assert.equal(root.querySelector('[data-deal-toggle]'),null);
  dispose();
  assert.equal(tick,null);
  win.matchMedia=()=>({matches:true});
  mountDeals(root)();
  assert.equal(tick,null);
});

test('hover pauses, vertical scroll is ignored, a swipe changes slides without navigation',()=>{
  const root=render([food,fountain]), win=root.ownerDocument.defaultView;
  let running=false;
  win.setInterval=()=>{running=true;return 1;};
  win.clearInterval=()=>{running=false;};
  const dispose=mountDeals(root);
  const current=()=>root.querySelector('[data-deal]:not([hidden])');
  const pointer=(type,x,y,pointerType='touch')=>current().querySelector('.deal-swipe').dispatchEvent(Object.assign(
    new win.Event(type,{bubbles:true}),{pointerType,clientX:x,clientY:y,pointerId:1}));
  pointer('pointerenter',0,0,'mouse');
  assert.equal(running,false);
  pointer('pointerleave',0,0,'mouse');
  assert.equal(running,true);
  pointer('pointerdown',100,20);
  pointer('pointerup',50,110);
  assert.equal(current().dataset.deal,fountain.variant_id);
  pointer('pointerdown',100,20);
  pointer('pointerup',20,25);
  assert.equal(current().dataset.deal,food.variant_id);
  assert.equal(current().dispatchEvent(new win.MouseEvent('click',{bubbles:true,cancelable:true,detail:1})),false);
  assert.equal(running,false);
  dispose();
});
test('offers listing has no secondary filter route and empty state retains catalog link',()=>{
  for(const lang of ['ru','uk','es']){
    assert.doesNotMatch(offersPage('cards',lang,'/catalogo'),/<a /);
    assert.match(offersPage('',lang,'/catalogo'),/href="\/catalogo"/);
  }
});

test('both pet banners invite the visitor to choose a set in the active language',()=>{
  for(const [lang,label] of Object.entries({ru:'Выбрать набор',uk:'Вибрати набір',es:'Elegir un set'})){
    const doc=new JSDOM(homePromotions(()=>'',lang)).window.document;
    const actions=doc.querySelectorAll('[data-gift-slide] .promo-link');
    assert.deepEqual([...actions].map(a=>a.textContent.trim()),[label,label]);
  }
});

test('all five localized banners use exact variants, live prices and matching artwork',async()=>{
  const {slots}=await import('../home-deal-art.js');
  const rows=slots.map(({id},i)=>({...food,variant_id:id,priceCents:1000+i}));
  for(const [idx,lang] of ['ru','es','uk'].entries()){
    const root=render(rows,lang);
    const slides=root.querySelectorAll('[data-deal]');
    assert.equal(slides.length,5);
    slides.forEach((slide,i)=>{
      const slot=slots[i];
      assert.equal(slide.querySelector('p').textContent,slot.caption[idx]);
      assert.equal(slide.querySelector('h2').innerHTML,slot.title[idx]);
      assert.ok(slide.href.endsWith('?variant='+slot.id));
      assert.ok(slide.querySelector('strong').textContent.includes('10,0'+i));
      if(slot.box){
        assert.equal(slide.querySelector('image').getAttribute('href'),slot.image);
        assert.equal(slide.querySelector('clipPath').id,'pack-'+slot.id);
      }else assert.equal(slide.querySelector('img').getAttribute('src'),slot.image);
    });
  }
  rows[1].offerPercent=0;
  rows[2].availableForCart=false;
  assert.deepEqual([...render(rows).querySelectorAll('[data-deal]')].map(a=>a.dataset.deal),
    [slots[0].id,slots[3].id,slots[4].id]);
});

test('one complete pass returns to the fountain and stays stopped after re-entry',()=>{
  const root=render([food,fountain]), win=root.ownerDocument.defaultView;
  let tick,observe;
  win.IntersectionObserver=class {
    constructor(cb){observe=ratio=>cb([{intersectionRatio:ratio,isIntersecting:!!ratio}]);}
    observe(){}
    disconnect(){}
  };
  win.setInterval=fn=>{tick=fn;return 1;};
  win.clearInterval=()=>{tick=null;};
  const dispose=mountDeals(root);
  observe(1);
  tick();
  observe(0);
  assert.equal(tick,null);
  observe(1);
  tick();
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,fountain.variant_id);
  assert.equal(tick,null);
  observe(0);
  observe(1);
  assert.equal(tick,null);
  root.querySelector('[data-deal-index="1"]').click();
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,food.variant_id);
  dispose();
});

test('outer swipes leave the SKU alone and only the center accepts short horizontal gestures',()=>{
  const root=render([food,fountain]),win=root.ownerDocument.defaultView;
  const dispose=mountDeals(root);
  const slide=()=>root.querySelector('[data-deal]:not([hidden])');
  function gesture(selector){
    for(const [type,clientX] of [['pointerdown',90],['pointerup',62]]){
      slide().querySelector(selector).dispatchEvent(Object.assign(new win.Event(type,{bubbles:true}),
        {pointerType:'touch',pointerId:1,clientX,clientY:120}));
    }
  }
  gesture('h2');
  assert.equal(slide().dataset.deal,fountain.variant_id);
  gesture('.deal-swipe');
  assert.equal(slide().dataset.deal,food.variant_id);
  dispose();
});

test('mobile swipes use the starting zone in either direction, without an extra selector',()=>{
  const {window:win}=new JSDOM(homePromotions(()=>'', 'ru',[food,fountain]),{pretendToBeVisual:true});
  const track=win.document.querySelector('.home-shortcuts');
  assert.equal(win.document.querySelector('.banner-nav'),null);
  const root=track.querySelector('.home-deals');
  win.matchMedia=q=>({matches:q.includes('max-width')});
  Object.defineProperty(track,'scrollWidth',{value:680});
  Object.defineProperty(track,'clientWidth',{value:360});
  track.scrollTo=({left})=>{track.scrollLeft=left;};
  const dispose=mountDeals(root);
  const current=()=>root.querySelector('[data-deal]:not([hidden])');
  function swipe(start,dx){
    for(const [type,el,x] of [['pointerdown',start,150],['pointerup',track,150+dx]]){
      el.dispatchEvent(Object.assign(new win.Event(type,{bubbles:true}),
        {pointerType:'touch',pointerId:2,clientX:x,clientY:100}));
    }
  }
  for(const dx of [65,-65]){
    swipe(current().querySelector('.deal-stage .deal-swipe'),dx);
    assert.equal(current().dataset.deal,food.variant_id);
    assert.equal(track.scrollLeft,0);
    swipe(current(),dx);
    assert.equal(track.scrollLeft,320);
    swipe(track.querySelector('.gift-switcher'),dx);
    assert.equal(track.scrollLeft,0);
    assert.equal(current().dataset.deal,food.variant_id);
    swipe(current().querySelector('.deal-swipe'),-dx);
    assert.equal(current().dataset.deal,fountain.variant_id);
  }
  dispose();
});
