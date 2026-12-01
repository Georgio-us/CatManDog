export function isCheckoutPhone(value) {
  const phone = String(value ?? '').trim();
  if (phone.length > 24 || !/^\+?[\d(][\d ().-]*$/u.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= (phone.startsWith('00') ? 17 : 15);
}
