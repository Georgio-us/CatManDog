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
    assert.equal(slides.length,1);
    assert.equal(slides[0].dataset.deal,fountain.variant_id);
    assert.equal(root.querySelector('.deal-swipe,button'),null);
    assert.equal(slots.length,5);
    slots.forEach((slot,i)=>{
      const slide=new JSDOM(homeDeals(rows,lang,()=>'',slot)).window.document.querySelector('[data-deal]');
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
  assert.equal(render(rows.slice(1)),null);
});

test('all horizontal swipes switch banners and preserve the fountain',()=>{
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
    for(const start of [current().querySelector('img'),current(),root.querySelector('.deal-bar a')]){
      swipe(start,dx);
      assert.equal(track.scrollLeft,320);
      swipe(track.querySelector('.gift-switcher'),-dx);
      assert.equal(track.scrollLeft,0);
      assert.equal(current().dataset.deal,fountain.variant_id);
    }
  }
  swipe(current(),4);
  assert.equal(track.scrollLeft,0);
  dispose();
  swipe(current(),65);
  assert.equal(track.scrollLeft,0);
});
