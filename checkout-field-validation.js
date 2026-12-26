import { isSupportedSpanishPostcode } from './shipping-policy.js?v=all-spain-20261128';

import { isCheckoutPhone } from './checkout-phone.js';

export const checkoutRequiredMark = '<span class="checkout-required" aria-hidden="true">*</span>';
export const checkoutRequiredLabel = label => `<span>${label} ${checkoutRequiredMark}</span>`;

const messages = {
  ru: {
    name: 'Укажите имя и фамилию', email: 'Укажите email', phone: 'Укажите телефон',
    city: 'Укажите город', postcode: 'Укажите почтовый индекс', street: 'Укажите улицу',
    building: 'Укажите номер дома', deliverySlot: 'Выберите интервал доставки',
    deadline: 'Укажите, когда нужен заказ', invalidEmail: 'Проверьте формат email, например name@example.com',
    invalidPhone: 'Введите номер телефона, например +34 600 000 000',
    invalidPostcode: 'Введите почтовый индекс из пяти цифр',
    localPostcode: 'Укажите индекс провинции Валенсия', nationalPostcode: 'Укажите действительный почтовый индекс Испании'
  },
  en: {
    name: 'Enter your full name', email: 'Enter your email address', phone: 'Enter your phone number',
    city: 'Enter your town or city', postcode: 'Enter your postcode', street: 'Enter your street',
    building: 'Enter the building number', deliverySlot: 'Select a delivery time',
    deadline: 'Tell us when you need your order', invalidEmail: 'Enter a valid email address, e.g. name@example.com',
    invalidPhone: 'Enter a valid phone number, e.g. +34 600 000 000', invalidPostcode: 'Enter a five-digit postcode',
    localPostcode: 'Enter a postcode in the province of Valencia', nationalPostcode: 'Enter a valid Spanish postcode'
  },
  es: {
    name: 'Indica tu nombre y apellidos', email: 'Indica tu correo electrónico', phone: 'Indica tu teléfono',
    city: 'Indica la localidad', postcode: 'Indica el código postal', street: 'Indica la calle',
    building: 'Indica el número', deliverySlot: 'Selecciona una franja de entrega',
    deadline: 'Indica para cuándo necesitas el pedido', invalidEmail: 'Comprueba el formato del correo, por ejemplo name@example.com',
    invalidPhone: 'Introduce un número de teléfono, por ejemplo +34 600 000 000',
    invalidPostcode: 'Introduce un código postal de cinco cifras',
    localPostcode: 'Indica un código postal de la provincia de Valencia', nationalPostcode: 'Indica un código postal válido de España'
  },
  uk: {
    name: 'Вкажіть ім’я та прізвище', email: 'Вкажіть email', phone: 'Вкажіть телефон',
    city: 'Вкажіть місто', postcode: 'Вкажіть поштовий індекс', street: 'Вкажіть вулицю',
    building: 'Вкажіть номер будинку', deliverySlot: 'Виберіть інтервал доставки',
    deadline: 'Вкажіть, коли потрібне замовлення', invalidEmail: 'Перевірте формат email, наприклад name@example.com',
    invalidPhone: 'Введіть номер телефону, наприклад +34 600 000 000',
    invalidPostcode: 'Введіть поштовий індекс із п’яти цифр',
    localPostcode: 'Вкажіть індекс провінції Валенсія', nationalPostcode: 'Вкажіть дійсний поштовий індекс Іспанії'
  }
};

export const checkoutPhoneError = language => (messages[language] || messages.es).invalidPhone;

function fieldError(form, field, copy) {
  if (field.type === 'radio') return field.validity.valueMissing ? copy[field.name] : '';
  const value = field.value.trim();
  if (!value) return copy[field.name];
  if (field.name === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value)))
    return copy.invalidEmail;
  if (field.name === 'phone' && (form.matches('[data-checkout-form]')
    ? !isCheckoutPhone(value) : value.length < field.minLength || value.length > field.maxLength))
    return copy.invalidPhone;
  if (field.name === 'postcode') {
    if (!/^\d{5}$/u.test(value)) return copy.invalidPostcode;
    const national = form.elements.deliveryRegion.value === 'national';
    if (national && !isSupportedSpanishPostcode(value)) return copy.nationalPostcode;
    if (!national && !value.startsWith('46')) return copy.localPostcode;
  }
  return '';
}

function fieldGroup(form, field) {
  return field.type === 'radio'
    ? Array.from(form.elements).filter(control => control.name === field.name)
    : [field];
}

function displayError(form, field, error) {
  const id = `${form.id}-error-${field.name}`;
  const group = fieldGroup(form, field);
  let message = form.ownerDocument.getElementById(id);
  if (error && !message) {
    message = form.ownerDocument.createElement('span');
    message.id = id;
    message.className = 'checkout-field-error';
    // The description is supplied through aria-describedby. Keep it out of
    // the accessible name derived from the label surrounding the input.
    message.setAttribute('aria-hidden', 'true');
    if (field.type === 'radio') field.closest('fieldset').append(message);
    else field.after(message);
  }
  if (error) message.textContent = error;
  else message?.remove();

  for (const control of group) {
    control.toggleAttribute('data-checkout-invalid', Boolean(error));
    if (error) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    const descriptions = (control.getAttribute('aria-describedby') || '').split(/\s+/u)
      .filter(description => description && description !== id);
    if (error) descriptions.push(id);
    if (descriptions.length) control.setAttribute('aria-describedby', descriptions.join(' '));
    else control.removeAttribute('aria-describedby');
  }
}

export function validateCheckoutFields(form, language) {
  const copy = messages[language] || messages.es;
  const seen = new Set();
  let firstInvalid;
  for (const field of form.elements) {
    if (!field.required || !field.willValidate || !copy[field.name] || seen.has(field.name)) continue;
    seen.add(field.name);
    const error = fieldError(form, field, copy);
    displayError(form, field, error);
    if (error) firstInvalid ||= field;
  }
  if (!firstInvalid) return true;
  firstInvalid.focus({ preventScroll: true });
  const target = firstInvalid.type === 'radio' ? firstInvalid.closest('fieldset') : firstInvalid.closest('label');
  target.scrollIntoView({ block: 'center', behavior: 'instant' });
  return false;
}

export function refreshCheckoutFieldError(field, language) {
  if (!field.matches('[data-checkout-invalid]')) return;
  const form = field.form;
  const copy = messages[language] || messages.es;
  displayError(form, field, fieldError(form, field, copy));
}
