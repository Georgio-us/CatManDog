// The quantity belongs to one history entry, never to the next visit to this SKU.
const transferKey = 'cmd.product.quantity.language';
const valid = n => Number.isInteger(n) && n >= 1 && n <= 99;

export function saveQuantity(sku, quantity, browser = window) {
  if (!sku || !valid(quantity)) return;
  try {
    browser.history.replaceState({ ...browser.history.state, productQuantity: { sku, quantity } }, '');
  } catch { /* History writes may be throttled. */ }
}

export function transferQuantity(language, browser = window) {
  try {
    const current = browser.history.state?.productQuantity;
    if (current) browser.sessionStorage.setItem(transferKey, JSON.stringify({
      ...current, language, time: Date.now()
    }));
  } catch { /* Storage is optional. */ }
}

export function restoreQuantity(sku, language, browser = window) {
  const saved = browser.history.state?.productQuantity;
  if (saved?.sku === sku && valid(saved.quantity)) return saved.quantity;
  try {
    const storage = browser.sessionStorage;
    const pending = storage.getItem(transferKey);
    if (!pending) return 1;
    storage.removeItem(transferKey);
    const item = JSON.parse(pending);
    if (item.language === language && item.sku === sku && valid(item.quantity) &&
        Date.now() - item.time < 60000) {
      saveQuantity(sku, item.quantity, browser);
      return item.quantity;
    }
  } catch { /* Start at one when storage is unavailable. */ }
  return 1;
}

export function quantityLimitMessage(count, language) {
  return ({
    ru: `В корзине уже ${count} шт. Максимум — 99 шт. одного варианта.`,
    uk: `У кошику вже ${count} шт. Максимум — 99 шт. одного варіанта.`,
    en: `You already have ${count} in your basket. The limit is 99 per option.`,
    es: `Ya hay ${count} uds. en la cesta. El máximo es de 99 por variante.`
  })[language];
}
