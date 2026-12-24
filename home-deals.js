import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js';
import { hasOffer } from './sku-offers.js';

const fountain='heybopet-hb-pwfs-s30s-white';
const slots=[
  [fountain,'HeyboPet','Фонтан без проводов','Fuente sin cables','Бездротовий фонтан','3 л','3 L','3 л'],
  ['orijen-kitten-340g','ORIJEN','Kitten','Kitten','Kitten','340 г','340 g','340 г'],
  ['acana-first-feast-1800g','ACANA','First Feast','First Feast','First Feast','1,8 кг','1,8 kg','1,8 кг'],
  ['leonardo-salmon-300g','LEONARDO','Adult GF Salmon','Adult GF Salmon','Adult GF Salmon','300 г','300 g','300 г'],
  ['dog-orijen-original-2-','ORIJEN','Original Dog','Original Dog','Original Dog','2 кг','2 kg','2 кг']
];
const copy={
  ru:['Смотреть все <span class="deal-qualifier">акционные </span>предложения','Предложения','Смотреть каталог','Подробнее'],
  es:['Ver todas las ofertas','Destacados','Ver catálogo','Ver detalles'],
  uk:['Переглянути всі <span class="deal-qualifier">акційні </span>пропозиції','Пропозиції','До каталогу','Докладніше']
};
const captions=[
  ['Для кошек','Para gatos','Для котів'],
  ['Корм для котят','Pienso para gatitos','Корм для кошенят'],
  ['Корм для котят','Pienso para gatitos','Корм для кошенят'],
  ['Корм для кошек','Pienso para gatos','Корм для котів'],
  ['Корм для собак','Pienso para perros','Корм для собак']
];
const escapeAttr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function homeDeals(rows,lang,icon) {
  const idx=['ru','es','uk'].indexOf(lang);
  const [all,label,catalog,details]=copy[lang]||copy.ru;
  const money=cents=>(cents/100).toFixed(2).replace('.',',')+' €';
  const available=rows.filter(r=>r.deliveryAvailable && r.availableForCart && r.priceCents>0);
  const slides=[],dots=[];
  for(const [slot,[id,brand,...names]] of slots.entries()) {
    const row=available.find(r=>r.variant_id===id);
    if(!row || (id!==fountain && !hasOffer(row))) continue;
    const image=row.variant_image_path || row.image_path;
    if(!image || !/^https:\/\/img\.catmandog\.es\//.test(image)) continue;
    const title=names[idx], size=names[idx+3];
    const url=storefrontHref(productHref(row.product_id),lang)+'?variant='+encodeURIComponent(id);
    const i=slides.length;
    slides.push(`<a class="deal-slide" data-deal="${id}" href="${escapeAttr(url)}" ${i?'hidden':''}>
      <div class="promo-copy">
        <span class="deal-brand">${brand} ${hasOffer(row)?`<b>-${Number(row.offerPercent)}%</b>`:''}</span>
        <h2>${title}</h2><p>${captions[slot][idx]} · ${size}</p>
        <div class="deal-price"><strong>${money(row.priceCents)}</strong>${hasOffer(row)?`<s>${money(row.regularPriceCents)}</s>`:''}</div>
        <span class="deal-details">${details} ${icon('arrow')}</span>
      </div>
      <div class="deal-art"><img alt="" src="${escapeAttr(image)}" loading="lazy" draggable="false"></div>
    </a>`);
    dots.push(`<button type="button" data-deal-index="${i}" aria-label="${brand} ${title}, ${size}" aria-pressed="${!i}"></button>`);
  }
  const offers=available.some(hasOffer);
  if(!slides.length) return '';
  return `<div class="home-deals" role="group" aria-label="${label}" data-no-translate>
    ${slides.join('')}
    ${slides.length>1?`<div class="gift-dots deal-controls">${dots.join('')}</div>`:''}
    <div class="deal-bar"><a class="promo-link" href="${storefrontHref(offers?'/ofertas':'/catalogo',lang)}"><span>${offers?all:catalog}</span>${icon('arrow')}</a></div>
  </div>`;
}

export function mountDeals(root) {
  if(!root?.querySelector('[data-deal-index]')) return ()=>{};
  const doc=root.ownerDocument, win=doc.defaultView;
  const slides=[...root.querySelectorAll('[data-deal]')],dots=root.querySelectorAll('[data-deal-index]');
  const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let index=0,manual=false,visible=!win.IntersectionObserver,hover=false,focus=false,timer,touch;
  let suppressUntil=0;
  function show(next) {
    index=(next+slides.length)%slides.length;
    slides.forEach((s,i)=>{ s.hidden=i!==index;dots[i].setAttribute('aria-pressed',String(i===index)); });
  }
  function sync() {
    win.clearInterval(timer);
    if(manual || touch || hover || focus || motion?.matches || !visible || doc.hidden) return;
    const preload=()=>{slides[(index+1)%slides.length].querySelector('img').loading='eager';};
    preload();
    timer=win.setInterval(()=>{show(index+1);preload();},1500);
  }
  const events=new win.AbortController();
  const on=(target,name,fn,opts={})=>target?.addEventListener?.(name,fn,{signal:events.signal,...opts});
  on(root,'click',e=>{
    if(e.detail && e.target.closest('[data-deal]') && Date.now()<suppressUntil) {
      e.preventDefault();e.stopPropagation();return;
    }
    const dot=e.target.closest('[data-deal-index]');
    if(dot) {manual=true;show(Number(dot.dataset.dealIndex));sync();}
  },{capture:true});
  on(root,'pointerdown',e=>{
    if(e.pointerType!=='touch'||!e.target.closest('[data-deal]')||touch) return;
    touch={id:e.pointerId,x:e.clientX,y:e.clientY};
    sync();
  });
  function finish(e) {
    if(!touch || touch.id!==e.pointerId) return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    touch=null;
    if(e.type==='pointerup' && Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.3) {
      suppressUntil=Date.now()+400;
      manual=true;
      show(index+(dx<0?1:-1));
    }
    sync();
  }
  on(root,'pointerup',finish);
  on(root,'pointercancel',finish);
  on(root,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync();}});
  on(root,'pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;sync();}});
  on(root,'focusin',()=>{focus=true;sync();});
  on(root,'focusout',e=>{if(!root.contains(e.relatedTarget)){focus=false;sync();}});
  on(doc,'visibilitychange',sync);
  on(motion,'change',sync);
  const observer=win.IntersectionObserver && new win.IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=0.4;
    if(!entry.isIntersecting) manual=false;
    sync();
  },{threshold:[0,0.4]});
  observer?.observe(root);
  sync();
  return ()=>{events.abort();observer?.disconnect();win.clearInterval(timer);};
}
