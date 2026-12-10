import test from 'node:test';
import assert from 'node:assert/strict';
import { es } from '../locales/es.js';
import { uk } from '../locales/uk.js';
import { ukExtra } from '../locales/uk-extra.js';
import { ukProductNames } from '../locales/uk-product-names.js';
import { marketUk } from '../locales/market-products.js';
import { ukDetails } from '../locales/uk-details.js';
import { esDetails } from '../locales/details-es.js';
import { catalogProducts } from '../data.js';
import { articlesUk } from '../journal-content-uk.js';

const saved = new Map([['catmandog-language', 'uk']]);
globalThis.localStorage = {
  getItem: key => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
  removeItem: key => saved.delete(key)
};
globalThis.location = { pathname: '/uk/', search: '', hash: '', assign(href) { this.target = href; } };
const ukrainian = await import('../locale.js?uk-public-test');
const { retailResearchBlock } = await import('../retail-research.js?v=ukrainian-public-3');

test('Ukrainian is a public language and translates the shopping flow', () => {
  assert.equal(ukrainian.locale(), 'uk');
  assert.equal(ukrainian.intlLocale(), 'uk-UA');
  for (const [source, expected] of [
    ['Главная', 'Головна'],
    ['Для кошек', 'Для котів'],
    ['Выбрать вариант', 'Вибрати варіант'],
    ['Ваша корзина', 'Ваш кошик'],
    ['Перейти к оформлению', 'Перейти до оформлення'],
    ['Как с вами связаться', 'Як із вами зв’язатися'],
    ['Проверить данные', 'Перевірити дані'],
    ['Помощь с заказом', 'Допомога із замовленням'],
    ['Восстановить пароль', 'Відновити пароль'],
    ['Корзина: 1 товар', 'Кошик: 1 товар'],
    ['Корзина: 2 товара', 'Кошик: 2 товари'],
    ['Корзина: 5 товаров', 'Кошик: 5 товарів'],
    ['Оплата подтверждена', 'Оплату підтверджено'],
    ['Доставка за 24-48 часов', 'Доставка за 24-48 годин'],
    ['Доставка за 24-48 часов. Укажите адрес и удобное время', 'Доставка за 24-48 годин. Вкажіть адресу та зручний час'],
    ['Кремовые лакомства', 'Кремові ласощі']
  ]) assert.equal(ukrainian.translate(source), expected, source);
});

test('Spanish SEO shell returns to the saved language for navigation and footer', () => {
  assert.equal(ukrainian.translate(ukrainian.restoreShellText('Catálogo')), 'Каталог');
  assert.equal(ukrainian.translate(ukrainian.restoreShellText('Selección para gatos')), 'Добірка для котів');
  assert.equal(ukrainian.translate(ukrainian.restoreShellText('Envíos y devoluciones')), 'Доставка та повернення');
});

test('Ukrainian copy covers every storefront key in the Spanish dictionary', () => {
  const missing = Object.keys(es).filter(key => !(key in uk) && !(key in ukExtra));
  assert.deepEqual(missing, []);
});

test('Catalog names and journal pages have Ukrainian copy', () => {
  const productNames = [...new Set(catalogProducts.map(product => product.name).filter(name => /[А-Яа-яЁё]/u.test(name)))];
  const localizedNames = new Set(catalogProducts.filter(product => product.localized?.uk?.name)
    .map(product => product.name));
  assert.deepEqual(productNames.filter(name => !(name in ukProductNames) && !(name in marketUk)
    && !localizedNames.has(name)), []);
  assert.deepEqual(articlesUk.map(article => article.id), ['home', 'play', 'travel']);
  for (const article of articlesUk) assert.ok(article.sections.every(section => section.paragraphs.length));
});

test('Catalog descriptions and details do not fall back to Russian or Spanish', () => {
  assert.deepEqual(Object.keys(esDetails).filter(source => !(source in ukDetails)), []);
  const descriptions = [...new Set(catalogProducts.map(product => product.description).filter(Boolean))];
  const untranslated = descriptions.filter(source => {
    const output = ukrainian.translate(source);
    return /[ыэёъЫЭЁЪ]/u.test(output) || /\b(?:для кошек|для собак с|влажный корм|сухой корм|полнорационный корм)\b/iu.test(output);
  });
  assert.deepEqual(untranslated, []);
  assert.equal(ukrainian.translate('Влажный корм NutriPlus с ягнёнком для собак'), 'Вологий корм NutriPlus із ягням для собак');
  assert.equal(ukrainian.translate('Yagu · T2 · шея 25-27 см - T4 · шея 35-37 см · 3 варианта'),
    'Yagu · T2 · шия 25-27 см - T4 · шия 35-37 см · 3 варіанти');
});

test('The retail price comparison follows the Ukrainian selection', () => {
  const sku = catalogProducts.find(product => product.id === 'rc-sterilised').variants[0];
  const block = retailResearchBlock(sku, { escape: value => value, money: amount => `${amount} €` });
  assert.match(block, /Ціни в інших магазинах/);
  assert.match(block, /Перевірено/);
  assert.doesNotMatch(block, /Precios observados|Цены в изученных|Consultado el|Проверено/);
});

test('Selecting a language saves the public preference', () => {
  ukrainian.setLocale('ru');
  assert.equal(saved.get('catmandog-language'), 'ru');
  assert.equal(location.target, '/ru/');
  ukrainian.setLocale('uk');
  assert.equal(saved.get('catmandog-language'), 'uk');
  assert.equal(location.target, '/uk/');
});
