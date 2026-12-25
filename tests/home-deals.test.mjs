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

test('native horizontal pan survives pointer cancellation and only outward swipes need assistance',()=>{
  const {window:win}=new JSDOM(homePromotions(()=>'', 'ru',[food,fountain]),{pretendToBeVisual:true});
  const track=win.document.querySelector('.home-shortcuts');
  const root=track.querySelector('.home-deals');
  Object.defineProperty(track,'scrollWidth',{value:680});
  Object.defineProperty(track,'clientWidth',{value:360});
  const calls=[];
  track.scrollTo=({left})=>calls.push(left);
  const dispose=mountDeals(root);
  function swipe(el,dx,dy=0,cancel=false){
    for(const type of ['touchstart','pointercancel',cancel?'touchcancel':'touchend']){
      const e=Object.assign(new win.Event(type,{bubbles:true,cancelable:true}),{
        touches:type==='touchstart'?[{clientX:150,clientY:100}]:[],
        changedTouches:[{clientX:150+dx,clientY:100+dy}]
      });
      assert.equal(el.dispatchEvent(e),true);
    }
  }
  const image=root.querySelector('img');
  swipe(image,-90);
  swipe(image,8);
  swipe(image,90,150);
  swipe(image,90,0,true);
  assert.deepEqual(calls,[]);
  swipe(image,90);
  track.scrollLeft=320;
  const gift=track.querySelector('.gift-switcher');
  swipe(gift,90);
  swipe(gift,-90);
  assert.deepEqual(calls,[320,0]);
  dispose();
  swipe(gift,-90);
  assert.equal(calls.length,2);
});
