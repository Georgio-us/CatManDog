export function mountGiftSlider(group) {
  if (!group) return () => {};
  const controls = group.querySelectorAll('[data-gift-switch]');
  const slides = group.querySelectorAll('[data-gift-slide]');
  function choose(event) {
    const button = event.target.closest('[data-gift-switch]');
    if (!button) return;
    const pet = button.dataset.giftSwitch;
    for (const control of controls)
      control.setAttribute('aria-pressed',String(control.dataset.giftSwitch === pet));
    for (const slide of slides) slide.hidden = slide.dataset.giftSlide !== pet;
  }
  group.addEventListener('click',choose);
  return () => group.removeEventListener('click',choose);
}
