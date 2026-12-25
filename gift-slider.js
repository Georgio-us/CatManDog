export function mountGiftSlider(group) {
  if (!group) return () => {};
  const view = group.ownerDocument.defaultView;
  const reduced = view.matchMedia?.('(prefers-reduced-motion: reduce)');
  const controls = group.querySelectorAll('[data-gift-switch], [data-gift-dot]');
  const slides = group.querySelectorAll('[data-gift-slide]');
  let current = 'cat';
  let timer;
  function show(pet) {
    current = pet;
    for (const button of controls)
      button.setAttribute('aria-pressed',String((button.dataset.giftSwitch || button.dataset.giftDot) === pet));
    for (const slide of slides) slide.hidden = slide.dataset.giftSlide !== pet;
  }
  let observer;
  function stop() { view.clearInterval(timer); observer?.disconnect(); }
  function choose(event) {
    const button = event.target.closest('[data-gift-switch], [data-gift-dot]');
    if (!button) return;
    stop();
    show(button.dataset.giftSwitch || button.dataset.giftDot);
  }
  group.addEventListener('click',choose);
  group.addEventListener('focusin',stop);
  function start() {
    timer = view.setInterval(() => {
      if (!group.isConnected || reduced?.matches) return stop();
      if (group.ownerDocument.hidden || group.matches(':hover')) return;
      show(current === 'cat' ? 'dog' : 'cat');
      if (current === 'cat') stop();
    }, 5000);
  }
  if (!reduced?.matches) {
    if (view.IntersectionObserver) {
      observer = new view.IntersectionObserver(([entry]) => {
        view.clearInterval(timer);
        if (entry.intersectionRatio >= 0.4) start();
      }, {threshold:0.4});
      observer.observe(group);
    } else start();
  }
  return () => {
    stop();
    group.removeEventListener('click',choose);
    group.removeEventListener('focusin',stop);
  };
}
