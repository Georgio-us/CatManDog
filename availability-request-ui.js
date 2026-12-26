import { productHref } from './seo-products.js?v=yagu-toys-20261116';

const copy = {
  ru: { title:'Сообщить о поступлении', intro:'Оставьте контакты, и мы сообщим, когда сможем предложить этот товар',
    name:'Имя', size:'Размер', chooseSize:'Выберите размер', phone:'Телефон / WhatsApp', contact:'Укажите email или телефон, чтобы мы могли ответить', consent:'Согласен на обработку контактов для ответа на этот запрос',
    send:'Отправить запрос', sent:'Запрос получен', thanks:'Мы свяжемся с вами, когда товар станет доступен',
    back:'К товару', error:'Не удалось отправить запрос. Попробуйте ещё раз' },
  en: { title:"Notify me when available", intro:"Leave us your details and we will let you know when we can offer this product",
    name:"Name", size:"Size", chooseSize:"Choose a size", phone:"Phone / WhatsApp", contact:"Please indicate your email or phone so we can answer you", consent:"I accept the processing of my data to respond to this request",
    send:"Send Request", sent:"Request received", thanks:"We will let you know when the product is available",
    back:"Back to product", error:"Could not close temporary folder:%s" },
  es: { title:'Avísame cuando esté disponible', intro:'Déjanos tus datos y te avisaremos cuando podamos ofrecer este producto',
    name:'Nombre', size:'Talla', chooseSize:'Elige una talla', phone:'Teléfono / WhatsApp', contact:'Indica tu email o teléfono para que podamos responderte', consent:'Acepto el tratamiento de mis datos para responder a esta solicitud',
    send:'Enviar solicitud', sent:'Solicitud recibida', thanks:'Te avisaremos cuando el producto esté disponible',
    back:'Volver al producto', error:'No se pudo enviar la solicitud. Inténtalo de nuevo' },
  uk: { title:'Повідомити про надходження', intro:'Залиште контакти, і ми повідомимо, коли зможемо запропонувати цей товар',
    name:'Ім’я', size:'Розмір', chooseSize:'Виберіть розмір', phone:'Телефон / WhatsApp', contact:'Вкажіть email або телефон, щоб ми могли відповісти', consent:'Погоджуюся на обробку контактів для відповіді на цей запит',
    send:'Надіслати запит', sent:'Запит отримано', thanks:'Ми зв’яжемося з вами, коли товар стане доступним',
    back:'До товару', error:'Не вдалося надіслати запит. Спробуйте ще раз' }
};

const orderCopy = {
  ru: { title: 'Запросить заказ', intro: 'Оставьте контакты. Сначала подтвердим наличие и сроки, затем согласуем оплату.',
    thanks: 'Свяжемся с вами, чтобы подтвердить наличие и сроки заказа' },
  en: { title: "Request", intro: "Leave us your details. We will confirm availability and deadline before agreeing to payment.",
    thanks: "We will contact you to confirm the availability and the time of the order" },
  es: { title: 'Solicitar pedido', intro: 'Déjanos tus datos. Confirmaremos la disponibilidad y el plazo antes de acordar el pago.',
    thanks: 'Te contactaremos para confirmar la disponibilidad y el plazo del pedido' },
  uk: { title: 'Запросити замовлення', intro: 'Залиште контакти. Спочатку підтвердимо наявність і терміни, потім узгодимо оплату.',
    thanks: 'Зв’яжемося з вами, щоб підтвердити наявність і терміни замовлення' }
};

export function availabilityRequestPage(product, variant, { language = 'ru', escape, icon, defaults = {}, sent = false, error = '' }) {
  const t = { ...(copy[language] || copy.ru), ...(variant.orderConfirmationRequired ? (orderCopy[language] || orderCopy.ru) : {}) };
  const privacy = language === 'en' ? '/privacy-en.html' : language === 'es' ? '/privacy-es.html' : language === 'uk' ? '/privacy-uk.html' : '/privacy.html';
  const productUrl = `${productHref(product.id)}?variant=${encodeURIComponent(variant.id)}`;
  const image = variant.image?.src || variant.image || product.image?.src || product.image;
  const sizes = !variant.orderConfirmationRequired && Array.isArray(product.sizes) && product.sizes.length > 1 ? product.sizes : [];
  const chosenSize = sizes.includes(defaults.size) ? defaults.size : '';
  return `<div class="availability-request-overlay"><div class="availability-request-dialog" role="dialog" aria-modal="true" aria-labelledby="availability-request-title" tabindex="-1"><div class="page checkout-page availability-request-page"><a class="rc-flow-back" href="${productUrl}">${icon('arrow')} ${t.back}</a>
    <div class="rc-flow-heading"><h1 id="availability-request-title">${t.title}</h1><p>${t.intro}</p></div>
    <div class="availability-request-product">${typeof image === 'string' && image ? `<img src="${escape(image)}" alt="">` : ''}<div><strong>${escape(product.name)}</strong><span>${escape(variant.label)}${sent && chosenSize ? ` · ${escape(t.size)} ${escape(chosenSize)}` : ''}</span></div></div>
    ${sent ? `<div class="checkout-preview-notice" role="status">${icon('check')}<div><strong>${t.sent}</strong><p>${t.thanks}</p></div></div>` :
    `<form class="checkout-form availability-request-form" data-availability-request="${escape(variant.id)}"><div class="checkout-fields">
      ${sizes.length ? `<label class="checkout-wide">${t.size}<select name="size" required><option value="">${t.chooseSize}</option>${sizes.map(size => `<option value="${escape(size)}" ${size === chosenSize ? 'selected' : ''}>${escape(size)}</option>`).join('')}</select></label>` : ''}
      <label>${t.name}<input name="name" required maxlength="100" autocomplete="name" value="${escape(defaults.name || '')}"></label>
      <label>Email<input name="email" type="email" maxlength="160" autocomplete="email" value="${escape(defaults.email || '')}"></label>
      <label>${t.phone}<input name="phone" type="tel" minlength="6" maxlength="24" autocomplete="tel" value="${escape(defaults.phone || '')}"></label>
      <p class="checkout-wide">${t.contact}</p>
      <label class="checkout-check checkout-wide"><input name="consent" type="checkbox" required><span>${t.consent} · <a href="${privacy}" target="_blank" rel="noopener noreferrer">${language === 'en' ? "Privacy" : language === 'es' ? 'Privacidad' : language === 'uk' ? 'Конфіденційність' : 'Конфиденциальность'}</a></span></label>
    </div><p class="checkout-error" role="alert">${escape(error)}</p><button class="button" type="submit">${t.send} ${icon('arrow')}</button></form>`}</div></div></div>`;
}
