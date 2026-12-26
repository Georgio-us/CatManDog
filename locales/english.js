import { english } from './en.js';

const units = { кг:'kg', г:'g', см:'cm', мм:'mm', мл:'ml', л:'L', шт:'pcs' };
const options = {
  'Белый':'White', 'Чёрный':'Black', 'Серый':'Grey', 'Голубой':'Light blue',
  'Бежевый':'Beige', 'Коричневый':'Brown', 'Антрацит':'Anthracite',
  'Лаванда':'Lavender', 'Зелёный чай':'Green tea', 'Размер':'Size', 'Цена товара':'Unit price',
  'около':'about', 'штук':'pcs', 'пакетов':'bags', 'рулона':'rolls', 'рулонов':'rolls', 'фильтра':'filters'
};
const optionPattern = new RegExp('(?<![а-яё])(' + Object.keys(options).join('|') + ')(?![а-яё])', 'gu');

export function translateEnglish(value) {
  if (typeof value !== 'string' || !value.trim()) return value;
  const source = value.trim();
  if (Object.hasOwn(english, source)) return value.replace(source, () => english[source]);
  if (!/[а-яё]/iu.test(source)) return value;
  return value
    .replace(/Показано (\d+) из (\d+)/gu, 'Showing $1 of $2')
    .replace(/^(\d+) из (\d+)(?: пунктов)? готово$/u, '$1 of $2 completed')
    .replace(/^Полезное для (.+)$/u, 'Resources for $1')
    .replace(/^Собираем (.+) в поездку$/u, 'Getting $1 ready to travel')
    .replace(/^Поездка (.+)$/u, 'Trip with $1')
    .replace(/(\d+) вариант(?:а|ов)?/gu, (_, n) => n + (n === '1' ? ' option' : ' options'))
    .replace(optionPattern, key => options[key])
    .replace(/Промокод (?=[A-Z0-9])/g,'Promo code ')
    .replace(/(\d),(\d)/g,'$1.$2')
    .replace(/(?<![0-9])1 шт(?![а-я0-9])/gu, '1 item')
    .replace(/(\d)\s*(кг|г|см|мм|мл|л|шт)(?![а-я])/giu, (_, n, u) => n + ' ' + units[u.toLowerCase()]);
}
