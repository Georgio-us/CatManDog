const labels = {
  es: ['Ampliar foto', 'Cerrar', 'Anterior', 'Siguiente'],
  ru: ['Увеличить фото', 'Закрыть', 'Предыдущее фото', 'Следующее фото'],
  uk: ['Збільшити фото', 'Закрити', 'Попереднє фото', 'Наступне фото'],
  en: ['Enlarge photo', 'Close', 'Previous photo', 'Next photo']
};
export const photoLabel = lang => labels[lang][0];

const icon = path => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

export function installPhotoViewer(app, language) {
  function show(trigger) {
    const main = trigger.querySelector('img');
    if (!main?.src || document.querySelector('.photo-viewer[open]')) return;
    const gallery = trigger.closest('.product-gallery,.giftbox-gallery');
    const thumbs = [...(gallery?.querySelectorAll('[data-gallery-index],[data-giftbox-photo]') || [])];
    const photos = thumbs.length ? thumbs.map(button => ({
      src: button.dataset.gallerySrc || button.querySelector('img').src,
      alt: button.dataset.galleryAlt || main.alt
    })) : [main];
    let index = Math.max(0, thumbs.findIndex(button => button.getAttribute('aria-pressed') === 'true'));
    const [title,close,prev,next] = labels[language()];
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-viewer';
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML = `<button type="button" aria-label="${close}">${icon('M6 6l12 12M18 6L6 18')}</button>
      <img draggable="false" alt="">
      ${photos.length > 1 ? `<button type="button" aria-label="${prev}">${icon('M15 5l-7 7 7 7')}</button>
      <button type="button" aria-label="${next}">${icon('M9 5l7 7-7 7')}</button>
      <output aria-live="polite"></output>` : ''}`;
    const image = dialog.querySelector('img');
    const [exit,back,forward] = dialog.querySelectorAll('button');
    function step(delta) {
      index = (index + delta + photos.length) % photos.length;
      image.src = photos[index].src;
      image.alt = photos[index].alt;
      if(back) dialog.querySelector('output').textContent = (index+1)+' / '+photos.length;
    }
    const hide = () => { dialog.close(); dialog.remove(); };
    exit.onclick = hide;
    if (back) {
      back.onclick = () => step(-1);
      forward.onclick = () => step(1);
    }
    dialog.onclick = e => { if (e.target === dialog) hide(); };
    dialog.onkeydown = e => {
      if (back && ['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    let start;
    dialog.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && !e.target.closest('button') ? e.touches[0] : null;
    },{passive:true});
    dialog.addEventListener('touchcancel', () => {start=null;});
    dialog.addEventListener('touchend', e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX-start.clientX;
      const dy = e.changedTouches[0].clientY-start.clientY;
      start=null;
      if ((window.visualViewport?.scale || 1)>1.01) return;
      if (Math.abs(dy)>64 && Math.abs(dy)>Math.abs(dx)*1.3) hide();
      else if (back && Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.3) step(dx<0 ? 1 : -1);
    },{passive:true});
    dialog.onclose = () => {
      window.removeEventListener('popstate',hide);
      window.removeEventListener('hashchange',hide);
      dialog.remove();
    };
    window.addEventListener('popstate',hide);
    window.addEventListener('hashchange',hide);
    step(0);
    document.body.append(dialog);
    dialog.showModal();
  }
  app.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-open-photo]');
    if (trigger) show(trigger);
  });
  app.addEventListener('keydown',e=>{
    if (e.target.matches('[data-open-photo]') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();
      show(e.target);
    }
  });
}
