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
  ru:['Все акции','Посмотреть','Пауза','Продолжить','Предложения','Смотреть каталог'],
  es:['Ver ofertas','Ver producto','Pausar','Continuar','Destacados','Ver catálogo'],
  uk:['Усі акції','Переглянути','Пауза','Продовжити','Пропозиції','До каталогу']
};
const escapeAttr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function homeDeals(rows,lang,icon) {
  const idx=['ru','es','uk'].indexOf(lang);
  const [all,see,pause,play,label,catalog]=copy[lang]||copy.ru;
  const money=cents=>(cents/100).toFixed(2).replace('.',',')+' €';
  const available=rows.filter(r=>r.deliveryAvailable && r.availableForCart && r.priceCents>0);
  const slides=[],dots=[];
  for(const [id,brand,...names] of slots) {
    const row=available.find(r=>r.variant_id===id);
    if(!row || (id!==fountain && !hasOffer(row))) continue;
    const image=row.variant_image_path || row.image_path;
    if(!image || !/^https:\/\/img\.catmandog\.es\//.test(image)) continue;
    const title=names[idx], size=names[idx+3];
    const url=storefrontHref(productHref(row.product_id),lang)+'?variant='+encodeURIComponent(id);
    const i=slides.length;
    slides.push(`<a class="deal-slide" data-deal="${id}" href="${escapeAttr(url)}" ${i?'hidden':''}>
      <div class="deal-body">
        <span class="deal-brand">${brand}</span>
        <h2>${title}</h2><span class="deal-size">${size}</span>
        <div class="deal-price"><strong>${money(row.priceCents)}</strong>${hasOffer(row)?`<s>${money(row.regularPriceCents)}</s>`:''}</div>
        <span class="deal-open">${see} ${icon('arrow')}</span>
      </div>
      <div class="deal-art"><img alt="" src="${escapeAttr(image)}" loading="lazy">${hasOffer(row)?`<b>-${Number(row.offerPercent)}%</b>`:''}</div>
    </a>`);
    dots.push(`<button type="button" data-deal-index="${i}" aria-label="${brand} ${title}, ${size}" aria-pressed="${!i}"></button>`);
  }
  const offers=available.some(hasOffer);
  if(!slides.length) return '';
  return `<div class="home-deals" role="group" aria-label="${label}" data-no-translate>
    ${slides.join('')}
    <div class="deal-bar"><a href="${storefrontHref(offers?'/ofertas':'/catalogo',lang)}">${offers?all:catalog}</a>
    ${slides.length>1?`<div class="deal-controls">${dots.join('')}<button type="button" data-deal-toggle data-pause="${pause}" data-play="${play}" aria-label="${pause}">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path class="deal-pause" d="M3 2h3v12H3zm7 0h3v12h-3z"/><path class="deal-play" d="M4 2l10 6-10 6z"/></svg></button></div>`:''}</div></div>`;
}

export function mountDeals(root) {
  const toggle=root?.querySelector('[data-deal-toggle]');
  if(!toggle) return ()=>{};
  const doc=root.ownerDocument, win=doc.defaultView;
  const slides=[...root.querySelectorAll('[data-deal]')],dots=root.querySelectorAll('[data-deal-index]');
  const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let index=0,paused=!!motion?.matches,visible=!win.IntersectionObserver,hover=false,timer;
  function show(next) {
    index=next;
    slides.forEach((s,i)=>{ s.hidden=i!==index;dots[i].setAttribute('aria-pressed',String(i===index)); });
  }
  function sync() {
    win.clearInterval(timer);
    toggle.dataset.paused=String(paused);
    toggle.setAttribute('aria-label',paused?toggle.dataset.play:toggle.dataset.pause);
    if(!paused && !hover && visible && !doc.hidden) {
      // Load the following photo before exposing its link.
      const preload=()=>{slides[(index+1)%slides.length].querySelector('img').loading='eager';};
      preload();
      timer=win.setInterval(()=>{show((index+1)%slides.length);preload();},1500);
    }
  }
  const events=new win.AbortController();
  const on=(target,name,fn)=>target?.addEventListener?.(name,fn,{signal:events.signal});
  on(root,'click',e=>{
    const dot=e.target.closest('[data-deal-index]');
    if(dot) { paused=true; show(Number(dot.dataset.dealIndex)); }
    else if(toggle.contains(e.target)) paused=!paused;
    sync();
  });
  on(root,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync();}});
  on(root,'pointerleave',()=>{hover=false;sync();});
  on(root,'focusin',e=>{if(e.target.closest('a')){paused=true;sync();}});
  on(doc,'visibilitychange',sync);
  on(motion,'change',()=>{if(motion.matches){paused=true;sync();}});
  const observer=win.IntersectionObserver && new win.IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=0.4;sync();
  },{threshold:0.4});
  observer?.observe(root);
  sync();
  return ()=>{events.abort();observer?.disconnect();win.clearInterval(timer);};
}
