// Display the window saved at payment. Never recalculate from the time of a page visit.
export function deliveryConfirmation(delivery, language) {
  const t = (ru, uk, es, en) => ({ru, uk, en: en, es})[language];
  const label = t('Ожидаемая доставка', 'Очікувана доставка', 'Entrega estimada', "Estimated delivery");
  const confirm = t('Согласуем срок с вами', 'Узгодимо строк із вами', 'Acordaremos el plazo contigo', "We’ll confirm the delivery date with you");
  if (delivery.specialOrder) return { label, value:confirm };
  const { from, to } = delivery.businessWindow || {};
  const valid = day => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))
    && new Date(day).toISOString().slice(0,10) === day;
  if (valid(from) && valid(to) && from <= to) {
    const format = new Intl.DateTimeFormat({ru:'ru-RU',uk:'uk-UA',en: 'en-GB', es:'es-ES'}[language], {
      day:'numeric', month:'long', timeZone:'UTC',
      ...(from.slice(0,4) !== to.slice(0,4) ? { year:'numeric' } : {})
    });
    const first = new Date(from);
    const value = from === to ? format.format(first) : format.formatRange(first, new Date(to));
    return { label, value, note: delivery.mode === 'local'
      ? t('Точное время согласуем с вами','Точний час узгодимо з вами','Acordaremos la hora contigo', "We’ll arrange a time with you") : '' };
  }
  const [min,max] = delivery.estimateBusinessDays || [];
  const days = Number.isInteger(min) && Number.isInteger(max) && min > 0 && max >= min
    ? (min === max ? min : min + '–' + max) : '';
  return { label, value: days ? days + ' ' + t('раб. дн.', 'роб. дн.', 'días laborables', "working days") : confirm };
}
