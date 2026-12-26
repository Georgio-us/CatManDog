// Work in cents and round once per unit. A new percentage always uses the regular price.
export function offerPrice(base, percent) {
  if (!Number.isSafeInteger(base) || base <= 0 || !Number.isInteger(percent) ||
      percent < 1 || percent > 99) return base;
  return Math.max(1, Math.round(base * (100 - percent) / 100));
}

// A reservation pauses a promotion. Only free physical units can receive it.
export function offerUnits(row, now = Date.now()) {
  if (!row.offer_percent || row.availability !== 'on_hand' || row.sale_status !== 'available' ||
      (row.offer_start && now < Date.parse(row.offer_start)) ||
      (row.offer_end && now >= Date.parse(row.offer_end))) return 0;
  return Math.max(0, (row.stock_quantity || 0) - (row.reserved_quantity || 0) - (row.committed_quantity || 0));
}

export function offerLimitText(limit, lang) {
  return ({ru:'Доступно по акции',uk:'Доступно за акцією',en:'Available at this price'}[lang] || 'Unidades en oferta') + ': ' + limit;
}

export function offerRow(row) {
  if (row.offerPercent) return row;
  const base = row.sale_price_cents;
  const offerLimit = offerUnits(row);
  const price = row.price_accepted && offerLimit ? offerPrice(base, row.offer_percent) : base;
  if (price === base) return row;
  return { ...row, offerLimit, regularPriceCents: base, offerPercent: row.offer_percent, sale_price_cents: price };
}

// Basket entries wrap the variant in sku, checkout lines carry the offer directly.
export function shippingCouponApplies(items, promo) {
  return Boolean(promo?.freeShipping && items.some(item => !(item.sku ?? item).offerPercent));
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
    en: "Promo codes only apply to full-price items",
    es: 'El código solo se aplica a los productos sin oferta',
    uk: 'Промокод діє лише на товари без акції'
  } : {
    ru: 'Все товары по акции. Промокод не применён и не израсходован.',
    en: "Every item is already on offer. Your code has not been applied and is still available to use.",
    es: 'Todos los productos están en oferta. El código no se aplica y no se consume.',
    uk: 'Усі товари за акцією. Промокод не застосовано й не використано.'
  };
  return `<p class="offer-note" data-no-translate>${text[lang] || text.ru}</p>`;
}

export const offerCopy = {
  en: ["Offers", "No offers right now.", "Browse products"],
  es: ['Ofertas', 'Ahora mismo no hay ofertas', 'Ver catálogo'],
  ru: ['Акции', 'Сейчас нет товаров по акции', 'Перейти в каталог'],
  uk: ['Акції', 'Зараз немає акційних товарів', 'Перейти до каталогу']
};

export const offerSeo = {
  en: ["Special offers for dogs and cats", "Compare regular and sale prices for each pack size. Promo codes only apply to full-price items."],
  es: ['Ofertas en productos para perros y gatos', 'Consulta el precio anterior y el precio con descuento de cada formato. Los códigos promocionales solo se aplican a productos sin oferta.'],
  ru: ['Скидки на товары для кошек и собак', 'Сравните обычную цену и цену со скидкой для каждой фасовки. Промокоды действуют только на товары без скидки.'],
  uk: ['Знижки на товари для котів і собак', 'Порівняйте звичайну ціну й ціну зі знижкою для кожного фасування. Промокоди діють лише на товари без знижки.']
};

// A shelf shows one format per product. Keep its position and prefer an eligible offer.
export function preferOfferRows(rows) {
  const featured = new Map();
  for (const row of rows) {
    if (row.deliveryAvailable && row.offerPercent && !featured.has(row.product_id))
      featured.set(row.product_id, row);
  }
  const seen = new Set();
  return rows.flatMap(row => {
    if (!row.deliveryAvailable || !featured.has(row.product_id)) return [row];
    if (seen.has(row.product_id)) return [];
    seen.add(row.product_id);
    return [featured.get(row.product_id)];
  });
}

export function offersPage(cards, language, catalogHref) {
  const [title, empty, link] = offerCopy[language];
  return `<div class="page offers-page"><h1 class="page-title">${title}</h1>${cards
    ? `<p class="lead" data-no-translate>${offerSeo[language][1]}</p><div class="product-grid">${cards}</div>`
    : `<p class="lead">${empty}</p><a class="button button-primary" href="${catalogHref}">${link}</a>`}</div>`;
}

export const hasOffer = sku => sku?.offerPercent > 0 && !sku.storefrontRetired && sku.regularPriceCents > 0;
export const offerBadge = sku => hasOffer(sku) ? `<span class="offer-badge">-${sku.offerPercent}%</span>` : '';
export const oldPrice = (sku, money) => hasOffer(sku)
  ? `<del class="offer-regular">${money(sku.regularPriceCents / 100)}</del>` : '';
