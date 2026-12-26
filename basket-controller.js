import { packPlans } from './pack-swap.js';
import { basketGroups } from './live-basket-ui.js';

async function requestReady(lines, signal) {
  const response = await fetch('/api/cart/ready', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lines }), signal
  });
  if (!response.ok) throw new Error('Cart check failed');
  const { ready } = await response.json();
  if (!Array.isArray(ready)) throw new Error('Invalid cart check response');
  return ready;
}

// Use live getters because navigation and account changes can replace both drafts.
export function createBasketController({ app, getCart, getRecurring, checkoutPromo, products,
  route, locale, hideToast, persist, render, cartPage, refreshEstimate, checkReady = requestReady }) {
  let packUndo, dismissedPack;
  const packReady = new WeakMap();
  const cartState = () => JSON.stringify([getCart(), checkoutPromo(), getRecurring()]);
  function finishSwap() {
    hideToast();
    persist();
    render();
    const focus = app.querySelector('[data-pack-undo], [data-pack-swap], #checkout');
    focus?.focus({preventScroll:true});
    focus?.scrollIntoView({block:'nearest'});
  }
  async function click(event) {
    const button = event.target.closest('[data-pack-swap],[data-pack-undo],[data-pack-dismiss]');
    if (!button || route().path!=='/cart') return;
    const cart = getCart();
    const state = cartState();
    if (button.hasAttribute('data-pack-undo')) {
      if (packUndo?.state!==state) return;
      cart[packUndo.index] = packUndo.original;
      packUndo = null;
      finishSwap();
      return;
    }
    if (button.hasAttribute('data-pack-dismiss')) {
      dismissedPack = state;
      button.closest('[data-pack-slot]').replaceChildren();
      return;
    }
    const slot = button.closest('[data-pack-slot]');
    const entries = basketGroups(cart,products).entries;
    const plan = packPlans(entries,checkoutPromo(),packReady.get(slot),locale(),new Date()).plans[Number(button.dataset.packSwap)];
    if (!plan || plan.target.id!==button.dataset.packId || getRecurring()?.enabled) { render(); return; }
    const message = slot.querySelector('[data-pack-message]');
    const buttons = slot.querySelectorAll('button');
    buttons.forEach(el=>el.disabled=true);
    const t = (ru, uk, es, en)=>({ru,uk,en: en, es})[locale()];
    message.textContent = t('Проверяем наличие…','Перевіряємо наявність…','Comprobando existencias…', "Checking stock…");
    try {
      const ready = await checkReady(plan.verify, AbortSignal.timeout(10000));
      if (!button.isConnected || cart !== getCart() || state !== cartState()) return;
      if (!plan.verify.every(([id])=>ready.includes(id))) {
        message.textContent = t('Цена или наличие изменились. Обновите страницу. Корзина сохранена.',
          'Ціна або наявність змінилися. Оновіть сторінку. Кошик збережено.',
          'Ha cambiado el precio o la disponibilidad. Actualiza la página. Tu cesta sigue igual.', "The price or availability has changed. Update the page. Your basket hasn’t changed.");
        return;
      }
    } catch {
      message.textContent = t('Не удалось проверить наличие. Попробуйте ещё раз.',
        'Не вдалося перевірити наявність. Спробуйте ще раз.','No pudimos comprobar las existencias. Inténtalo de nuevo.', "We couldn't check the stock.");
      return;
    } finally { buttons.forEach(el=>el.disabled=false); }
    const original = cart[plan.index];
    cart[plan.index] = plan.updated;
    packUndo = {state:cartState(),original,index:plan.index};
    finishSwap();
  }

  async function checkBasketQuantities(node) {
    if (!node) return;
    const slot = node.matches('.basket-delivery') && app.querySelector('[data-pack-slot]');
    const extra = slot && slot.querySelector('[data-pack-check]')?.dataset.packCheck;
    if (!node.dataset.check && !extra) return;
    const lines = [...JSON.parse(node.dataset.check || '[]'), ...JSON.parse(extra || '[]')];
    if (!lines.length) return;
    try {
      const ready = await checkReady(lines);
      if (!node.isConnected) return;
      if (node.matches('[data-checkout-timing]')) {
        refreshEstimate(node,new Set(ready));
        return;
      }
      const template = document.createElement('template');
      template.innerHTML = cartPage(new Set(ready));
      const updated = template.content.querySelector('.basket-delivery');
      if (!updated) return;
      const panel = template.content.querySelector('[data-pack-slot]');
      if (slot && panel) {
        packReady.set(slot,new Set(ready));
        slot.replaceChildren(...panel.childNodes);
      }
      node.replaceChildren(...updated.childNodes);
      node.dataset.check = '';
      node.dataset.cutoff = updated.dataset.cutoff;
      const statuses = template.content.querySelectorAll('.basket-status');
      app.querySelectorAll('.basket-status').forEach((el,i) => {
        if (statuses[i]) el.replaceChildren(...statuses[i].childNodes);
      });
    } catch { /* Keep the unconfirmed estimate offline. */ }
  }


  function panelState() {
    const state = cartState();
    if (packUndo?.state !== state) packUndo = null;
    if (dismissedPack !== state) dismissedPack = null;
    return { packUndo, hidePacks: getRecurring()?.enabled || dismissedPack === state };
  }

  return { click, panelState, checkBasketQuantities };
}
