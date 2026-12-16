// Work in cents and round once per unit. A new percentage always uses the regular price.
export function offerPrice(base, percent) {
  if (!Number.isSafeInteger(base) || base <= 0 || !Number.isInteger(percent) ||
      percent < 1 || percent > 99) return base;
  return Math.max(1, Math.round(base * (100 - percent) / 100));
}

export function offerRow(row) {
  if (row.offerPercent) return row;
  const base = row.sale_price_cents;
  const price = row.price_accepted ? offerPrice(base, row.offer_percent) : base;
  if (price === base) return row;
  return { ...row, regularPriceCents: base, offerPercent: row.offer_percent, sale_price_cents: price };
}

export function couponBase(items) {
  return items.reduce((sum, item) => item.offerPercent ? sum :
    sum + (item.lineCents ?? Math.round(item.price * 100) * item.qty), 0);
}

// Allocate the rounded discount once. Persist the result so the order of lines in SQL doesn't matter.
export function allocateCoupon(items, discount, eligible) {
  let total = 0, assigned = 0;
  for (const item of items) {
    if (!item.offerPercent) total += item.lineCents;
    const target = eligible ? Math.round(total * discount / eligible) : 0;
    item.couponCents = target - assigned;
    assigned = target;
  }
}

export function couponNote(items, promo, lang) {
  if (!promo || !items.some(item => item.offerPercent)) return '';
  const mixed = items.some(item => !item.offerPercent);
  const text = mixed ? {
    ru: 'Промокод действует только на товары без акции',
    es: 'El código solo se aplica a los productos sin oferta',
    uk: 'Промокод діє лише на товари без акції'
  } : {
    ru: 'Все товары по акции. Промокод не применён и не израсходован.',
    es: 'Todos los productos están en oferta. El código no se aplica y no se consume.',
    uk: 'Усі товари за акцією. Промокод не застосовано й не використано.'
  };
  return `<p class="offer-note" data-no-translate>${text[lang] || text.ru}</p>`;
}

export const offerCopy = {
  es: ['Ofertas', 'Ahora mismo no hay ofertas', 'Ver catálogo'],
  ru: ['Акции', 'Сейчас нет товаров по акции', 'Перейти в каталог'],
  uk: ['Акції', 'Зараз немає акційних товарів', 'Перейти до каталогу']
};

export function offersPage(cards, language, catalogHref) {
  const [title, empty, link] = offerCopy[language];
  return `<div class="page offers-page"><h1 class="page-title">${title}</h1>${cards
    ? `<div class="product-grid">${cards}</div>`
    : `<p class="lead">${empty}</p><a class="button button-primary" href="${catalogHref}">${link}</a>`}</div>`;
}

export const hasOffer = sku => sku?.offerPercent > 0 && !sku.storefrontRetired && sku.regularPriceCents > 0;
export const offerBadge = sku => hasOffer(sku) ? `<span class="offer-badge">-${sku.offerPercent}%</span>` : '';
export const oldPrice = (sku, money) => hasOffer(sku)
  ? `<del class="offer-regular">${money(sku.regularPriceCents / 100)}</del>` : '';
