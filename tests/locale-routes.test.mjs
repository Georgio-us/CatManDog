import test from 'node:test';
import assert from 'node:assert/strict';

import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { storefrontHref, storefrontLanguage, storefrontNavigationHref } from '../storefront-language-routes.js';

test('public URL sets language independently of a previous preference', () => {
  assert.equal(storefrontLanguage('/producto/royal-canin-sterilised-37', '', 'ru'), 'es');
  assert.equal(storefrontLanguage('/uk/selecciones/gatos', '', 'ru'), 'uk');
  assert.equal(storefrontLanguage('/ru/', '#/checkout', 'uk'), 'ru');
  assert.equal(storefrontLanguage('/', '#/checkout', 'uk'), 'uk');
  assert.equal(storefrontHref('/ru/producto/churu-kuritsa?variant=one&utm_source=test', 'uk'),
    '/uk/producto/churu-kuritsa?variant=one&utm_source=test');
  assert.equal(storefrontHref('/uk/revista/play', 'es'), '/revista/play');
  assert.equal(storefrontHref('/admin', 'uk'), '/admin');
});

for (const language of ['ru', 'uk', 'es']) {
  globalThis.localStorage = { getItem: () => 'ru' };
  globalThis.location = { pathname: storefrontHref('/revista', language), search: '' };
  const current = await import(`../locale.js?route-preference-${language}`);
  test(`${language} opens on its stable public links`, () => {
    assert.equal(current.locale(), language);
    if (language === 'es') {
      assert.equal(current.translate('Самовывоз'), 'Recogida');
      assert.equal(current.translate('Добавить товары'), 'Añadir productos');
      assert.equal(current.translate('Без промокода'), 'Quitar código promocional');
      assert.equal(current.translate('Промокод SUISSAVECINOS10'), 'Código promocional SUISSAVECINOS10');
      assert.equal(current.translate('Duvo+ · 350 г · около 10 штук'), 'Duvo+ · 350 g · unas 10 unidades');
      assert.equal(current.translate('На следующем шаге проверьте данные. Оплата станет доступна после включения приёма заказов.'),
        'En el siguiente paso, revisa los datos. El pago estará disponible cuando aceptemos pedidos.');
    }
    if (language === 'uk') {
      assert.equal(current.translate('Без промокода'), 'Без промокоду');
      assert.equal(current.translate('Промокод SUISSAVECINOS10'), 'Промокод SUISSAVECINOS10');
      assert.equal(current.translate('Duvo+ · 350 г · около 10 штук'), 'Duvo+ · 350 г · близько 10 штук');
      assert.equal(current.translate('Выбрано: Сухий корм'), 'Обрано: Сухий корм');
      assert.equal(current.translate('На следующем шаге проверьте данные. Оплата станет доступна после включения приёма заказов.'),
        'На наступному кроці перевірте дані. Оплата стане доступною після запуску приймання замовлень.');
    }
  });
}


for (const [lang, path] of [['es', '/revista/play'], ['ru', '/ru/zhurnal/igry-s-pitomtsem'], ['uk', '/uk/zhurnal/ihry-z-ulublentsem']]) {
  globalThis.localStorage = { getItem: () => lang === 'ru' ? 'uk' : 'ru' };
  globalThis.location = { pathname: path, search: '', hash: '', assign: value => { globalThis.switchDestination = value; } };
  const current = await import(`../locale.js?journal-language-${lang}`);
  test(`journal URL selects ${lang} regardless of saved language`, () => {
    assert.equal(current.locale(), lang);
    globalThis.location.pathname = path;
    current.setLocale('es');
    assert.equal(globalThis.switchDestination, '/revista/play');
  });
}


test('private routes use the current tab or explicit return language while public URLs stay canonical', () => {
  const pages = ['cart', 'checkout', 'checkout/preview', 'account/orders', 'pickup-cart'];
  for (const path of pages) {
    for (const [selected, saved] of [['es', 'ru'], ['ru', 'uk'], ['uk', 'es']]) {
      const fragment = '#/' + path;
      assert.equal(storefrontLanguage('/', fragment, saved, selected), selected);
      assert.equal(storefrontLanguage('/', fragment, saved, saved, selected), selected);
      assert.equal(storefrontNavigationHref(fragment, selected), selected === 'es' ? fragment : `/${selected}/${fragment}`);
    }
  }
  assert.equal(storefrontLanguage('/producto/churu-kuritsa', '', 'ru', 'uk', 'uk'), 'es');
  assert.equal(storefrontLanguage('/uk/producto/churu-kuritsa', '', 'ru', 'es'), 'uk');
  assert.equal(storefrontNavigationHref('/producto/yagu-mochila-sorolla?variant=a#detalles', 'ru'),
    '/ru/producto/yagu-mochila-sorolla?variant=a#detalles');
  assert.equal(storefrontNavigationHref('/ru/zhurnal/pocemu?utm_source=test', 'ru'),
    '/ru/zhurnal/pocemu?utm_source=test');
  assert.equal(storefrontNavigationHref('/purchase-terms-es.html', 'uk'), '/purchase-terms-uk.html');
  assert.equal(storefrontNavigationHref('https://example.com/cart', 'ru'), 'https://example.com/cart');
  assert.equal(storefrontNavigationHref('#details', 'uk'), '#details');
});

test('the homepage restores a saved choice on entry and preserves campaign parameters', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const [, bootstrap] = html.match(/<script>([\s\S]*?)<\/script>/u);
  const origin = 'https://catmandog.es';
  function open(pathname, search, hash, referrer, choice) {
    let target;
    runInNewContext(bootstrap, { URL,
      location: { origin, pathname, search, hash, replace: value => { target = value; } },
      document: { referrer, documentElement: { setAttribute() {} } },
      localStorage: { getItem: () => choice } });
    return target;
  }
  assert.equal(open('/', '?utm_source=telegram', '', '', 'ru'), '/ru/?utm_source=telegram');
  assert.equal(open('/', '', '#/', '', 'uk'), '/uk/#/');
  assert.equal(open('/', '', '', '', null), undefined);
  assert.equal(open('/', '', '', origin + '/producto/churu-kuritsa', 'ru'), undefined);
  assert.equal(open('/producto/churu-kuritsa', '', '', '', 'ru'), undefined);
  assert.equal(open('/', '', '#/cart', '', 'ru'), undefined);
});

test('Russian link normalization keeps scanning after ordinary text and leaves explicit language links alone', async () => {
  const document = {
    documentElement: { lang: 'ru' }, querySelector() { return null; }, addEventListener() {},
    createTreeWalker(root) {
      const descendants = [...(root.children || [])];
      return {
        nextNode() {
          this.currentNode = descendants.shift();
          descendants.unshift(...(this.currentNode?.children || []));
          return this.currentNode;
        }
      };
    }
  };
  function element(tag, attrs = {}, children = []) {
    return { tagName: tag, nodeType: 1, children, closest() { return null; },
      matches() { return false; }, hasAttribute(name) { return Object.hasOwn(attrs, name); },
      getAttribute(name) { return attrs[name] ?? null; }, setAttribute(name, value) { attrs[name] = value; } };
  }
  const title = { nodeType: 3, nodeValue: 'В каталоге' };
  const product = element('A', { href: '/producto/yagu-mochila-sorolla' });
  const cart = element('A', { href: '#/cart' });
  const alternate = element('A', { href: '/revista/travel', hreflang: 'es' });
  document.body = element('BODY', {}, [title, element('SECTION', {}, [product, cart, alternate])]);
  Object.assign(globalThis, { document, Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4 }, MutationObserver: class { observe() {} },
    location: { pathname: '/ru/zhurnal/puteshestvie-s-pitomtsem', hash: '', search: '' } });
  const current = await import('../locale.js?walk-russian-links');
  current.installLocale();
  assert.equal(product.getAttribute('href'), '/ru/producto/yagu-mochila-sorolla');
  assert.equal(cart.getAttribute('href'), '/ru/#/cart');
  assert.equal(alternate.getAttribute('href'), '/revista/travel');
});


test('explicit language change replaces the language in a payment return URL', async () => {
  let url;
  globalThis.location = { pathname: '/ru/', hash: '#/checkout/payment-error', search: '?lang=ru',
    assign: value => { url = value; } };
  const current = await import('../locale.js?switch-return-language');
  current.setLocale('es');
  assert.equal(url, '/?lang=es#/checkout/payment-error');
});
