// Display only. Basket eligibility, pickup and shipping tariffs remain independent.
const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'});
export const afterLocalCutoff = now => Number(clock.format(now)) >= 17;
const copy = {
  ru: {
    badge:'Доставка сегодня',
    stock:['Товар на складе. В пределах Валенсии доставим сегодня, если закажете до 17:00.','Товар на складе. Заказы с 17:00 доставим по Валенсии завтра.'],
    city:'Валенсия', normal:'Валенсия · 2–3 рабочих дня', national:'Материковая Испания · 2–5 рабочих дней',
    more:'Доставка со склада действует в пределах свободного остатка. Срок для всего количества уточним.'
  },
  en: {
    badge: 'Delivery today',
    stock: ['In stock. Order before 17:00 for delivery today in Valencia.', 'In stock. Orders placed from 17:00 will arrive tomorrow in Valencia.'],
    city: 'Valencia', normal: 'Valencia · 2–3 working days', national: 'Mainland Spain · 2–5 working days',
    more: 'Fast delivery applies to available stock. We’ll confirm the delivery time for the full quantity.'
  },
  es: {
    badge:'Entrega hoy',
    stock:['En stock. Entrega hoy en la ciudad de València si haces tu pedido antes de las 17:00.','En stock. A partir de las 17:00, entrega mañana en la ciudad de València.'],
    city:'València', normal:'València · 2–3 días laborables', national:'España peninsular · 2–5 días laborables',
    more:'La entrega rápida depende de las unidades en stock. Confirmaremos el plazo para la cantidad solicitada.'
  },
  uk: {
    badge:'Доставка сьогодні',
    stock:['Товар на складі. Доставимо сьогодні в межах Валенсії, якщо замовите до 17:00.','Товар на складі. Для замовлень від 17:00 доставка в межах Валенсії — завтра.'],
    city:'Валенсія', normal:'Валенсія · 2–3 робочі дні', national:'Материкова Іспанія · 2–5 робочих днів',
    more:'Швидка доставка залежить від залишку на складі. Уточнимо термін для всієї кількості.'
  }
};

export function deliveryText(language, kind, now = new Date(), quantity = 1) {
  const t = copy[language] || copy.ru;
  if (kind === 'badge') return (afterLocalCutoff(now)
    ? ({ru:'Доставка завтра',en: "Delivery tomorrow", es:'Entrega mañana',uk:'Доставка завтра'})[language] : t.badge) + ' · ' + t.city;
  const day = afterLocalCutoff(now) ? 1 : 0;
  if (kind === 'stock' && quantity > 1) return t.more;
  return (kind === 'stock' ? t.stock[day] + ' ' : t.normal + ' · ') + t.national;
}

export function deliveryBadge(display, language, escape) {
  if (!display || (display.status === 'available' && !display.pickup)) return '';
  const stock = display.status === 'available';
  const text = stock ? deliveryText(language,'badge') : display.label;
  const style = display.status === 'preorder' ? 'supplier' : display.status;
  return `<span class="product-availability-tag product-availability-${style}" data-no-translate${stock ? ' data-local-delivery data-delivery-clock="badge"' : ''}>${escape(text)}</span>`;
}

export function deliveryDetail(display, language, quantity = 1) {
  if (display.status !== 'available') return '';
  const kind = display.pickup ? 'stock' : 'normal';
  return `<div class="availability-selected availability-selected-available" role="status" data-no-translate><strong data-delivery-clock="${kind}">${deliveryText(language,kind,new Date(),quantity)}</strong></div>`;
}

export function refreshDelivery(root, language, now = new Date()) {
  const qty = Number(root.querySelector('#detail-qty')?.textContent || 1);
  for (const el of root.querySelectorAll('[data-delivery-clock]')) {
    const next = deliveryText(language, el.dataset.deliveryClock, now, qty);
    if (el.textContent !== next) el.textContent = next;
  }
}
