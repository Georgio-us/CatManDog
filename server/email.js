import { englishItem } from './customer-item.js';
import { deliveryConfirmation } from '../delivery-confirmation.js';
import { renderOrderEmail } from './order-email.js';
import { isStaging } from './environment.js';

export function emailReady() {
  if (isStaging()) return false;
  try {
    return !!process.env.RESEND_API_KEY && !!process.env.RESEND_FROM &&
      new URL(process.env.PUBLIC_BASE_URL).protocol === 'https:';
  } catch { return false; }
}

async function sendEmail(to, subject, message, fetcher = fetch, html = null) {
  if (!emailReady()) throw new Error('Почтовая отправка не настроена');
  const response = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM, to: [to], subject,
      text: message, ...(html ? { html } : {}), reply_to: 'support@catmandog.es' }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Почтовый сервис не принял письмо (${response.status || 'ошибка'})`);
}

export async function sendProductReviewAccess(order, token, proof) {
  const language = ['es', 'ru', 'uk', 'en'].includes(order.locale) ? order.locale : 'es';
  const copy = {
    en: ["Review your CatManDog order", "Follow this link to review your products. The link expires in 24 hours."],
    es: ['Valora tu compra en CatManDog', 'Abre este enlace para valorar los productos de tu pedido. El enlace caduca en 24 horas.'],
    ru: ['Оцените покупку в CatManDog', 'Откройте ссылку, чтобы оценить товары из вашего заказа. Она действует 24 часа.'],
    uk: ['Оцініть покупку в CatManDog', 'Відкрийте посилання, щоб оцінити товари зі свого замовлення. Воно діє 24 години.']
  }[language];
  const url = new URL('/review.html', process.env.PUBLIC_BASE_URL);
  url.searchParams.set('lang', language);
  url.hash = token + '.' + proof;
  await sendEmail(order.email, copy[0], copy[1] + '\n\n' + url.href);
}

export async function sendOrderConfirmation(order, items, fetcher = fetch) {
  const language = ['ru', 'es', 'uk', 'en'].includes(order.locale) ? order.locale : 'ru';
  const euros = cents => language === 'en' ? '€' + (Number(cents) / 100).toFixed(2) : `${(Number(cents) / 100).toFixed(2).replace('.', ',')} €`;
  const labels = language === 'en' ? { subject: "Order confirmation", paid: "Payment confirmed", intro: "We’ve received payment for order",
      delivery: "Delivery", subtotal: "Items", discount: 'Discount', address: "Address",
      preference: "Delivery requested", total: 'Total', contact: "We'll confirm the delivery details with you.",
      terms: "Conditions of purchase and returns", seller: "Seller", orders: "See my orders" } : language === 'es'
    ? { subject: 'Confirmación de pedido', paid: 'Pago confirmado', intro: 'Hemos recibido el pago de tu pedido',
      delivery: 'Entrega', subtotal: 'Productos', discount: 'Descuento', address: 'Dirección',
      preference: 'Entrega solicitada', total: 'Total', contact: 'Confirmaremos los detalles de la entrega contigo',
      terms: 'Condiciones de compra y devoluciones', seller: 'Vendedor', orders: 'Ver mis pedidos' }
    : language === 'uk'
      ? { subject: 'Підтвердження замовлення', paid: 'Оплату підтверджено', intro: 'Ми отримали оплату за ваше замовлення',
        delivery: 'Доставка', subtotal: 'Товари', discount: 'Знижка', address: 'Адреса',
        preference: 'Побажання щодо доставки', total: 'Разом', contact: 'Ми зв’яжемося з вами, щоб підтвердити деталі доставки',
        terms: 'Умови купівлі та повернення', seller: 'Продавець', orders: 'Мої замовлення' }
      : { subject: 'Подтверждение заказа', paid: 'Оплата подтверждена', intro: 'Мы получили оплату за ваш заказ',
        delivery: 'Доставка', subtotal: 'Товары', discount: 'Скидка', address: 'Адрес',
        preference: 'Пожелание по доставке', total: 'Итого', contact: 'Мы свяжемся с вами, чтобы подтвердить детали доставки',
        terms: 'Условия покупки и возврата', seller: 'Продавец', orders: 'Мои заказы' };
  const termsPage = language === 'en' ? 'purchase-terms-en.html' : language === 'es' ? 'purchase-terms-es.html'
    : language === 'uk' ? 'purchase-terms-uk.html' : 'purchase-terms.html';
  if (language === 'en') items = items.map(item => {
    const display = englishItem(item.product_id, item.name, item.variant_label);
    return { ...item, name: display.name, variant_label: display.variant };
  });
  const lines = items.map(item => `${item.name} - ${item.variant_label} × ${item.quantity}: ${euros(item.unit_price_cents * item.quantity)}`);
  const address = order.delivery_address || {};
  const pickup = order.delivery_preference?.mode === 'pickup';
  if (!pickup && /^(35|38|51|52)/.test(String(address.postcode || ''))) {
    labels.contact += language === 'en' ? ". Local taxes and customs charges, if applicable, are paid separately by the recipient upon receipt of the order" : language === 'es'
      ? '. Los impuestos locales y los gastos de aduana, si se aplican, los paga el destinatario por separado al recibir el pedido'
      : language === 'uk'
        ? '. Місцеві податки та митні збори, якщо їх нарахують, одержувач сплачує окремо під час вручення'
        : '. Местные налоги и таможенные сборы, если их начислят, получатель оплачивает отдельно при вручении';
  }
  if (pickup) {
    labels.delivery = language === 'en' ? "Collection" : language === 'es' ? 'Recogida' : language === 'uk' ? 'Самовивіз' : 'Самовывоз';
    labels.address = labels.delivery;
    labels.preference = language === 'en' ? "Pick-up time" : language === 'es' ? 'Hora de recogida' : language === 'uk' ? 'Час отримання' : 'Время получения';
    labels.contact = language === 'en' ? "We will contact you to agree when to collect the order" : language === 'es' ? 'Te contactaremos para acordar cuándo recoger el pedido'
      : language === 'uk' ? 'Зв’яжемося з вами, щоб узгодити час отримання замовлення'
        : 'Свяжемся с вами, чтобы согласовать время получения заказа';
  }
  const destination = pickup ? (language === 'en' ? "Valencia - we will agree the pick up point with you" : language === 'es' ? 'València - acordaremos el punto de recogida contigo'
    : language === 'uk' ? 'Валенсія - місце отримання узгодимо з вами'
      : 'Валенсия - место получения согласуем с вами') : [address.street, address.building, address.apartment,
    address.postcode, address.city, language === 'en' ? 'Spain' : 'España'].filter(Boolean).join(', ');
  const delivery = order.delivery_preference || {};
  const estimate = !pickup && ['local','national'].includes(delivery.mode)
    ? deliveryConfirmation(delivery, language) : null;
  if (estimate) labels.preference = estimate.label;
  const preference = pickup ? (language === 'en' ? "We'll agree on the time after payment." : language === 'es' ? 'Acordaremos la hora después del pago'
    : language === 'uk' ? 'Узгодимо час після оплати' : 'Согласуем время после оплаты')
    : delivery.mode === 'slot' || delivery.mode === 'scheduled'
    ? [delivery.date, delivery.window || delivery.time].filter(Boolean).join(' · ')
    : estimate ? [estimate.value, estimate.note].filter(Boolean).join(' · ')
    : delivery.specialOrder ? deliveryConfirmation(delivery, language).value
    : delivery.mode === 'preorder' ? (delivery.estimateBusinessDays ? '4-6 business days (estimated)' : 'Delivery date to be confirmed after checking the supplier') : delivery.mode === 'national' ? 'España' : '';
  const text = `${labels.intro} ${order.number}\n\n${lines.join('\n')}\n${labels.subtotal}: ${euros(order.subtotal_cents)}\n${labels.discount}: -${euros(order.discount_cents)}\n${labels.delivery}: ${euros(order.delivery_cents)}\n${labels.total}: ${euros(order.total_cents)}\n\n${labels.address}: ${destination}\n${labels.preference}: ${preference}\n${labels.contact}.\n\n${labels.seller}: PUZANOV HEORHII (CatManDog)\nsupport@catmandog.es · +34 665 240 277\n${labels.terms}: https://catmandog.es/${termsPage}\n`;
  const html = renderOrderEmail(order, items, labels, euros, destination, preference, termsPage);
  await sendEmail(order.email, `${labels.subject} ${order.number} - CatManDog`, text, fetcher, html);
}

export async function notifyServiceRequest(request, fetcher = fetch) {
  const kind = request.kind === 'return' ? 'возврат' : request.kind === 'availability' ? 'поступление товара'
    : request.kind === 'urgent' ? 'срочная доставка' : request.kind === 'coupon' ? 'проблема с купоном' : 'вопрос';
  const order = request.orderNumber ? `Заказ: ${request.orderNumber}\n` : '';
  const subject = `Новое обращение CatManDog - ${kind}`;
  const inbox = request.kind === 'coupon' ? 'info@catmandog.es'
    : process.env.SUPPORT_INBOX || 'support@catmandog.es';
  const notices = [sendEmail(inbox, subject,
    `Новое обращение ${request.id}\nEmail: ${request.email}\n${request.name ? `Имя: ${request.name}\n` : ''}${request.phone ? `Телефон: ${request.phone}\n` : ''}${order}Сообщение:\n${request.message}\n\nОтветьте клиенту из панели управления`, fetcher),
  ...(request.email ? [sendEmail(request.email,
    request.locale === 'en' ? "We’ve received your enquiry - CatManDog" : request.locale === 'es' ? 'Hemos recibido tu consulta - CatManDog'
      : request.locale === 'uk' ? 'Ми отримали ваше звернення - CatManDog'
        : 'Мы получили ваше обращение - CatManDog',
    request.locale === 'en' ? `Hello,

${request.kind === 'availability' ? "We have received your request. We will let you know when we can offer you this product." : request.kind === 'urgent' ? "We have received your urgent delivery request. We will check the products and call you before payment." : `We have received your consultation${request.orderNumber ? ` about order ${request.orderNumber}` : ''}We 'll answer this email.`}

Request number: ${request.id}\n\nCatManDog` : request.locale === 'es'
      ? `Hola:\n\n${request.kind === 'availability' ? 'Hemos recibido tu solicitud. Te avisaremos cuando podamos ofrecerte este producto.' : request.kind === 'urgent' ? 'Hemos recibido tu solicitud de entrega urgente. Comprobaremos los productos y te llamaremos antes del pago.' : `Hemos recibido tu consulta${request.orderNumber ? ` sobre el pedido ${request.orderNumber}` : ''}. Te responderemos a este correo.`}\n\nNúmero de consulta: ${request.id}\n\nCatManDog`
      : request.locale === 'uk'
        ? `Вітаємо! ${request.kind === 'availability' ? 'Ми отримали ваш запит і повідомимо, коли зможемо запропонувати цей товар.' : request.kind === 'urgent' ? 'Ми отримали запит на термінову доставку. Перевіримо товари та зателефонуємо до оплати.' : `Ми отримали ваше звернення${request.orderNumber ? ` щодо замовлення ${request.orderNumber}` : ''} і відповімо на цей email.`}\n\nНомер звернення: ${request.id}\n\nCatManDog`
        : `Здравствуйте! ${request.kind === 'availability' ? 'Мы получили ваш запрос и сообщим, когда сможем предложить этот товар.' : request.kind === 'urgent' ? 'Мы получили заявку на срочную доставку. Проверим товары и позвоним до оплаты.' : `Мы получили ваше обращение${request.orderNumber ? ` по заказу ${request.orderNumber}` : ''} и ответим на этот email.`}\n\nНомер обращения: ${request.id}\n\nCatManDog`, fetcher)] : [])];
  const notifications = await Promise.allSettled(notices);
  if (notifications.some(result => result.status === 'rejected'))
    throw new Error('Не удалось отправить одно или несколько писем об обращении');
}

export async function sendServiceReply(to, requestId, message, fetcher = fetch, language = 'ru') {
  const spanish = language === 'es';
  const ukrainian = language === 'uk';
  await sendEmail(to,
    language === 'en' ? `CatManDog reply to your request ${requestId.slice(0, 8)}` : spanish ? `Respuesta de CatManDog a tu consulta ${requestId.slice(0, 8)}`
      : ukrainian ? `Відповідь CatManDog на звернення ${requestId.slice(0, 8)}`
        : `Ответ CatManDog по обращению ${requestId.slice(0, 8)}`,
    language === 'en' ? `Hello,

${message}

If you have more questions, answer this email.` : spanish ? `Hola:\n\n${message}\n\nSi tienes más preguntas, responde a este correo.\n\nCatManDog`
      : ukrainian ? `Вітаємо!\n\n${message}\n\nЯкщо у вас залишилися запитання, дайте відповідь на цей лист.\n\nCatManDog`
        : `Здравствуйте!\n\n${message}\n\nЕсли у вас остались вопросы, ответьте на это письмо.\n\nCatManDog`, fetcher);
}

export async function sendAccountLink(to, kind, token, fetcher = fetch, language = 'ru', returnTo = '') {
  if (!emailReady()) throw new Error('Почтовая отправка не настроена');
  const base = new URL(process.env.PUBLIC_BASE_URL);
  if (language === 'en') base.pathname = '/en/';
  base.hash = `/account/${kind === 'verify' ? 'verify' : 'reset'}?token=${token}${['pet', 'checkout', 'orders', 'cart'].includes(returnTo) ? '&return=' + returnTo : ''}`;
  const url = base.toString();
  const spanish = language === 'es';
  const ukrainian = language === 'uk';
  const title = language === 'en' ? (kind === 'verify' ? 'Confirm your email - CatManDog' : 'Reset your password - CatManDog') : spanish ? (kind === 'verify' ? 'Confirma tu email - CatManDog' : 'Restablece tu contraseña - CatManDog')
    : ukrainian ? (kind === 'verify' ? 'Підтвердьте email CatManDog' : 'Відновлення пароля CatManDog')
      : (kind === 'verify' ? 'Подтвердите email CatManDog' : 'Восстановление пароля CatManDog');
  const instruction = language === 'en' ? (kind === 'verify' ? 'Confirm email' : 'Set a new password') : spanish ? (kind === 'verify' ? 'Confirmar email' : 'Crear una nueva contraseña')
    : ukrainian ? (kind === 'verify' ? 'Підтвердити email' : 'Створити новий пароль')
      : (kind === 'verify' ? 'Подтвердить email' : 'Создать новый пароль');
  const reminder = language === 'en' ? "If you didn't request this message, you can ignore it." : spanish ? 'Si no solicitaste este mensaje, puedes ignorarlo.'
    : ukrainian ? 'Якщо ви не запитували цей лист, просто не переходьте за посиланням.'
      : 'Если вы не запрашивали это письмо, просто не переходите по ссылке';
  const response = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM, to: [to], subject: title,
      html: `<p>${title}</p><p><a href="${url}">${instruction}</a></p><p>${reminder}</p>`,
      text: `${title}\n\n${instruction}: ${url}\n\n${reminder}` }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('Почтовый сервис не принял письмо');
}
