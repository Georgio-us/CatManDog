import { isCheckoutPhone } from './checkout-phone.js';

// wa.me expects international digits only. Unprefixed numbers are local to Spain.
export function whatsappDigits(value) {
  if (typeof value !== 'string' || !isCheckoutPhone(value)) return '';
  const phone = value.trim();
  let digits = phone.replace(/\D/g,'');
  if (phone.startsWith('00')) digits = digits.slice(2);
  else if (!phone.startsWith('+')) {
    if (/^[6789]\d{8}$/.test(digits)) digits = '34' + digits;
    else if (!digits.startsWith('34')) return '';
  }
  if (digits.startsWith('34')) return /^34[6789]\d{8}$/.test(digits) ? digits : '';
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : '';
}
