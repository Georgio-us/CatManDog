const labels={
  ru:['Акции','Подарочные наборы'],
  uk:['Акції','Подарункові набори'],
  es:['Ofertas','Sets de regalo']
};

export function bannerNav(language) {
  return `<div class="banner-nav" data-no-translate>${(labels[language]||labels.es).map((text,index)=>
    `<button type="button" aria-pressed="${index===0}">${text}</button>`).join('')}</div>`;
}

export function mountBannerNav(track) {
  const nav=track?.previousElementSibling;
  if(!nav?.matches('.banner-nav')) return ()=>{};
  const buttons=[...nav.querySelectorAll('button')];
  const reduced=track.ownerDocument.defaultView.matchMedia?.('(prefers-reduced-motion: reduce)');
  function sync() {
    const active=track.scrollLeft>(track.scrollWidth-track.clientWidth)/2?1:0;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  }
  function select(e) {
    const index=buttons.indexOf(e.target.closest('button'));
    if(index>=0) track.scrollTo({left:index?track.scrollWidth-track.clientWidth:0,
      behavior:reduced?.matches?'instant':'smooth'});
  }
  nav.addEventListener('click',select);
  track.addEventListener('scroll',sync,{passive:true});
  sync();
  return ()=>{
    nav.removeEventListener('click',select);
    track.removeEventListener('scroll',sync);
  };
}
