import { deliveryConfirmation } from './delivery-confirmation.js';

export function paymentHelp(enabled, number, language) {
  const subject = encodeURIComponent(number || '');
  const href = enabled ? '#/support' + (number ? '?order=' + subject : '')
    : 'mailto:support@catmandog.es' + (number ? '?subject=' + subject : '');
  const text = {ru:'Нужна помощь с заказом', uk:'Потрібна допомога із замовленням', es:'¿Necesitas ayuda con tu pedido?'}[language];
  return `<a data-no-translate class="text-link" href="${href}">${text}</a>`;
}

export function paymentResult(session, { language, escape, icon, money, supportEnabled, slot, paidActions }) {
  const t = (ru, uk, es) => ({ru, uk, es})[language];
  const order = session.order || {};
  const paid = order.paymentStatus === 'paid';
  const failed = order.paymentStatus === 'failed';
  const polling = session.busy || session.timer;
  const title = paid ? t('Оплата подтверждена','Оплату підтверджено','Pago confirmado')
    : failed ? t('Оплата не прошла','Оплата не пройшла','Pago no completado')
    : polling ? t('Проверяем оплату','Перевіряємо оплату','Estamos comprobando el pago')
    : t('Ждём подтверждения оплаты','Чекаємо на підтвердження оплати','Pago pendiente de confirmación');
  const message = failed ? t('Если деньги списались, свяжитесь с нами','Якщо кошти списано, зв’яжіться з нами','Si se ha realizado el cargo, contacta con nosotros')
    : session.error ? t('Не удалось проверить оплату. Не платите повторно.','Не вдалося перевірити оплату. Не сплачуйте повторно.','No hemos podido comprobar el pago. No vuelvas a pagar.')
    : t('Подтверждение ещё не поступило. Не платите повторно.','Підтвердження ще не надійшло. Не сплачуйте повторно.','Aún no hemos recibido la confirmación. No vuelvas a pagar.');
  const hint = polling ? t('Статус обновится автоматически','Статус оновиться автоматично','El estado se actualizará automáticamente')
    : t('Проверьте статус ещё раз или свяжитесь с нами','Перевірте статус ще раз або зв’яжіться з нами','Vuelve a comprobar el estado o contacta con nosotros');
  const delivery = paid && order.delivery && deliveryConfirmation(order.delivery,language);
  const retry = t('Проверить ещё раз','Перевірити ще раз','Comprobar de nuevo');
  return `<div class="page checkout-page checkout-result">
    <div role="status" data-no-translate>
      <h1>${title}</h1>
      ${paid ? '' : `<p class="checkout-lead">${message}${failed ? '' : '<br>'+hint}</p>`}
      ${order.number ? `<div class="checkout-preview-notice">
        ${icon(paid ? 'check' : 'shield')}<div>
          <strong>${t('Заказ','Замовлення','Pedido')} ${escape(order.number)}</strong>
          ${Number.isInteger(order.totalCents) ? `<p>${t('Сумма','Сума','Importe')} · ${money(order.totalCents / 100)}</p>` : ''}
          ${delivery ? `<p class="payment-delivery">${delivery.label} · <strong>${escape(slot || delivery.value)}</strong></p>` : ''}
          ${delivery?.note ? `<p>${delivery.note}</p>` : ''}
        </div></div>` : ''}
    </div>
    <div class="checkout-result-actions">
      ${paid ? paidActions : failed ? `<a class="button" href="#/cart" data-no-translate>${t('В корзину','До кошика','Volver a la cesta')}</a>`
        : `<button data-no-translate type="button" class="button" data-payment-refresh ${session.busy ? 'disabled' : ''}>${retry}</button>`}
      ${paymentHelp(supportEnabled,order.number,language)}
    </div>
  </div>`;
}
