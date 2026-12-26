import { productHref } from './seo-products.js';
import { storefrontHref } from './storefront-language-routes.js';

const addLabel = { en: "Add to basket", es: 'Añadir al carrito', ru: 'В корзину', uk: 'До кошика' };

export function renderJournalProducts(products, language, escape) {
  return '<div class="journal-shop-grid">' + products.map(({ productId, variantId, name, size }) => {
    const href = storefrontHref(productHref(productId) + '?variant=' + encodeURIComponent(variantId), language);
    return '<div class="journal-shop-item" data-journal-sku="' + escape(variantId) +
      '"><a data-journal-product data-journal-next="product" href="' + escape(href) + '"><strong>' + escape(name) +
      '</strong><span>' + escape(size) + '</span></a><div class="journal-shop-purchase"><span data-journal-price></span>' +
      '<button type="button" class="journal-action" data-add-variant="' + escape(variantId) +
      '" data-product-id="' + escape(productId) + '" hidden>' + addLabel[language] + '</button></div></div>';
  }).join('') + '</div>';
}

export function renderJournalChecklist(id, title, items, escape, hideLegend = false, renderItem = escape) {
  return '<fieldset class="journal-checklist" data-journal-list="' + escape(id) + '"><legend' + (hideLegend ? ' class="visually-hidden"' : '') + '>' + escape(title) + '</legend>' +
    items.map((item, index) => '<label><input type="checkbox" data-journal-check="' + index +
      '"><span>' + renderItem(item) + '</span></label>').join('') + '</fieldset>';
}

export function renderJournalCalendar({ dateLabel, buttonLabel, eventTitle, filename, eventType }, escape) {
  return '<form data-journal-calendar data-calendar-title="' + escape(eventTitle) + '" data-calendar-file="' +
    escape(filename) + '" data-calendar-event="' + escape(eventType) + '"><label>' +
    escape(dateLabel) + '<input type="date" name="date" required></label>' +
    '<button type="submit" class="journal-action secondary">' + escape(buttonLabel) + '</button></form>';
}

export function renderJournalChecklistProgress(count, copy, escape) {
  const initial = copy.label.replace('{checked}', '0').replace('{total}', String(count));
  return '<div class="journal-checklist-progress" data-journal-checklist-progress data-count-label="' + escape(copy.label) +
    '"><label><span data-journal-checked-count aria-live="polite">' + escape(initial) +
    '</span><progress value="0" max="' + count + '"></progress></label>' +
    '<button type="button" class="journal-action secondary" data-journal-check-reset disabled>' + escape(copy.reset) +
    '</button></div>';
}
