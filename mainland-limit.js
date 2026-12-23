import { isMainlandPostcode, isSupportedSpanishPostcode } from './shipping-policy.js';
import { MAINLAND_MAX_GRAMS, UNKNOWN_UNIT_GRAMS } from './mainland-rate.js';

export function weightDestination(postcode) {
  const code = String(postcode || '').trim();
  if (!isSupportedSpanishPostcode(code)) return 'invalid';
  if (!isMainlandPostcode(code)) return 'national';
  // A 46 prefix only allows an address check. It never grants local delivery.
  return code.startsWith('46') ? 'check-local' : 'blocked';
}

export function estimatedNote(rate,language) {
  const count = rate.estimatedUnits;
  return count ? ({
    ru:`Без указанного веса · ${count} × ${UNKNOWN_UNIT_GRAMS} г`,
    uk:`Без зазначеної ваги · ${count} × ${UNKNOWN_UNIT_GRAMS} г`,
    es:`Sin peso indicado · ${count} × ${UNKNOWN_UNIT_GRAMS} g`
  })[language] : '';
}

export function weightMessage(rate, language) {
  const kg = g => new Intl.NumberFormat(({ru:'ru-RU',uk:'uk-UA',es:'es-ES'})[language],
    {maximumFractionDigits:3}).format(g/1000) + (language === 'es' ? ' kg' : ' кг');
  const limit = kg(MAINLAND_MAX_GRAMS);
  const total = kg(rate.grams);
  const excess = kg(rate.excessGrams);
  const note = estimatedNote(rate,language);
  const message = ({
    ru:`До ${limit}. Расчётный вес ${total}. Уберите не менее ${excess} для доставки по материку.`,
    uk:`До ${limit}. Розрахункова вага ${total}. Зменште вагу щонайменше на ${excess} для доставки материком.`,
    es:`Máximo ${limit}. Peso calculado de ${total}. Reduce el peso al menos ${excess} para el envío peninsular.`
  })[language];
  return {message,note};
}

export function weightGate(rate, language, escape, values) {
  const t = (ru,uk,es)=>({ru,uk,es})[language];
  const {message,note} = weightMessage(rate,language);
  const field = key => escape(values[key] || '');
  return `<section class="weight-gate" data-no-translate>
    <h1>${t('Куда доставить заказ?','Куди доставити замовлення?','¿Dónde quieres recibir tu pedido?')}</h1>
    <div class="basket-note"><strong>${t('Материковая Испания','Материкова Іспанія','España peninsular')}</strong>
      <p>${message}</p>${note ? '<small>'+note+'</small>' : ''}
      <a class="text-link" href="#/cart">${t('Изменить корзину','Змінити кошик','Modificar cesta')}</a>
    </div>
    <p>${t('Для города Валенсии, островов, Сеуты и Мелильи лимит 32 кг не действует. Укажите индекс, чтобы проверить доставку.',
      'Для міста Валенсії, островів, Сеути й Мелільї ліміт 32 кг не діє. Вкажіть індекс, щоб перевірити доставку.',
      'El límite de 32 kg no se aplica a la ciudad de València, las islas, Ceuta ni Melilla. Introduce el código postal para comprobar la entrega.')}</p>
    <form data-weight-form class="checkout-form">
      <label>${t('Почтовый индекс','Поштовий індекс','Código postal')}<input name="postcode" required inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" value="${field('postcode')}"></label>
      <fieldset data-weight-address hidden disabled>
        <legend>${t('Проверим, входит ли адрес в зону доставки по Валенсии','Перевіримо, чи входить адреса до зони доставки у Валенсії','Comprobaremos si la dirección está en la zona de reparto de València')}</legend>
        <label>${t('Город','Місто','Ciudad')}<input name="city" required autocomplete="address-level2" value="${field('city') || 'València'}"></label>
        <label>${t('Улица','Вулиця','Calle')}<input name="street" required autocomplete="address-line1" maxlength="120" value="${field('street')}"></label>
        <label>${t('Номер дома','Номер будинку','Número')}<input name="building" required maxlength="16" value="${field('building')}"></label>
      </fieldset>
      <p class="checkout-error" role="alert" data-weight-error></p>
      <button class="button" type="submit">${t('Продолжить','Продовжити','Continuar')}</button>
    </form>
  </section>`;
}
