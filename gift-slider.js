export function mountGiftSlider(group) {
  if (!group) return () => {};
  const controls = group.querySelectorAll('[data-gift-switch], [data-gift-dot]');
  const slides = group.querySelectorAll('[data-gift-slide]');
  function choose(event) {
    const button = event.target.closest('[data-gift-switch], [data-gift-dot]');
    if (!button) return;
    const pet = button.dataset.giftSwitch || button.dataset.giftDot;
    for (const control of controls)
      control.setAttribute('aria-pressed',String((control.dataset.giftSwitch || control.dataset.giftDot) === pet));
    for (const slide of slides) slide.hidden = slide.dataset.giftSlide !== pet;
  }
  group.addEventListener('click',choose);
  return () => group.removeEventListener('click',choose);
}
