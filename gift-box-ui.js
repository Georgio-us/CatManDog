const text = {
  ru: {
    intro: 'Выберите вкус Churu, два пауча и игрушку - свой набор увидите сразу',
    churuIntro: 'Соберите 12 стиков Churu по вкусам вашего кота',
    draft: 'Карточка готовится к запуску',
    preview: 'Варианты наполнения ниже - предварительный макет. Покупка откроется после проверки доступных товаров и складского учёта.',
    gallery: 'Фотографии набора',
    image: 'Фото',
    price: 'Цена набора с IVA',
    mixedTitle: 'Выберите наполнение',
    churuTitle: 'Выберите вкусы для 12 стиков',
    churuFlavor: 'Вкус Churu',
    wetOne: 'Первый пауч', wetTwo: 'Второй пауч', toy: 'Игрушка',
    tuna: 'Тунец', chicken: 'Курица',
    royal: 'Royal Canin Sterilised 85 г', leonardo: 'Leonardo Pollo 85 г',
    mice: 'Duvo+ - две мышки', fish: 'Duvo+ - маленькая рыбка',
    mouse: 'Duvo+ - мышка с хвостиком',
    selected: 'Ваш набор', sticks: 'стиков',
    format: 'Выберите набор', mixFormat: '4 Churu + 2 пауча + игрушка', churuFormat: '12 стиков Churu',
    start: 'Соберите свой домик', look: 'Как выглядит домик', complete: 'Состав набора',
    churuHelp: 'Упаковка из 4 стиков', wetHelp: 'Выберите два пауча по отдельности', toyHelp: 'Одна небольшая игрушка',
    stickHelp: 'Всего 12 стиков. Меняйте количество каждого вкуса',
    countError: 'Для этого набора нужно выбрать ровно 12 стиков',
    unavailable: 'Оформление откроется после утверждения состава',
    sample: 'Фотографии показывают возможное наполнение. Фактический состав будет соответствовать вашему выбору.',
    specifications: 'О наборе', more: 'Другие фотографии'
  },
  es: {
    intro: 'Elige el sabor de Churu, dos sobres y un juguete. Verás tu set al instante',
    churuIntro: 'Combina 12 sticks Churu con los sabores que más le gustan a tu gato',
    draft: 'Ficha en preparación',
    preview: 'Las opciones de contenido son una vista previa. La compra se abrirá tras confirmar la disponibilidad y el control del inventario.',
    gallery: 'Fotos del set', image: 'Foto', price: 'Precio del set con IVA',
    mixedTitle: 'Elige el contenido', churuTitle: 'Elige los sabores de los 12 sticks',
    churuFlavor: 'Sabor de Churu', wetOne: 'Primer sobre', wetTwo: 'Segundo sobre', toy: 'Juguete',
    tuna: 'Atún', chicken: 'Pollo', royal: 'Royal Canin Sterilised 85 g',
    leonardo: 'Leonardo Pollo 85 g', mice: 'Duvo+ - dos ratones',
    fish: 'Duvo+ - pez pequeño', mouse: 'Duvo+ - ratón con cola',
    selected: 'Tu casita', sticks: 'sticks',
    format: 'Elige tu set', mixFormat: '4 Churu + 2 sobres + juguete', churuFormat: '12 sticks Churu',
    start: 'Prepara tu casita', look: 'Así es la casita', complete: 'Contenido elegido',
    churuHelp: 'Un paquete de 4 sticks', wetHelp: 'Elige cada sobre por separado', toyHelp: 'Un juguete pequeño',
    stickHelp: 'Son 12 sticks en total. Ajusta cuántos quieres de cada sabor',
    countError: 'Este set debe contener exactamente 12 sticks',
    unavailable: 'La compra se abrirá cuando confirmemos el contenido',
    sample: 'Las fotos muestran posibles combinaciones. Prepararemos el contenido según tu elección.',
    specifications: 'Sobre el set', more: 'Más fotos'
  },
  uk: {
    intro: 'Оберіть смак Churu, два паучі та іграшку - свій набір побачите одразу',
    churuIntro: 'Складіть 12 стіків Churu зі смаками, які любить ваш кіт',
    draft: 'Картку готуємо до запуску',
    preview: 'Варіанти наповнення нижче - попередній макет. Купівля стане доступною після перевірки товарів і складського обліку.',
    gallery: 'Фотографії набору', image: 'Фото', price: 'Ціна набору з ПДВ',
    mixedTitle: 'Оберіть наповнення', churuTitle: 'Оберіть смаки для 12 стіків',
    churuFlavor: 'Смак Churu', wetOne: 'Перший пауч', wetTwo: 'Другий пауч', toy: 'Іграшка',
    tuna: 'Тунець', chicken: 'Курка', royal: 'Royal Canin Sterilised 85 г',
    leonardo: 'Leonardo Pollo 85 г', mice: 'Duvo+ - дві мишки',
    fish: 'Duvo+ - маленька рибка', mouse: 'Duvo+ - мишка з хвостиком',
    selected: 'Ваш набір', sticks: 'стіків',
    format: 'Оберіть набір', mixFormat: '4 Churu + 2 паучі + іграшка', churuFormat: '12 стіків Churu',
    start: 'Складіть свій будиночок', look: 'Який вигляд має будиночок', complete: 'Обраний склад',
    churuHelp: 'Упаковка з 4 стіків', wetHelp: 'Оберіть кожен пауч окремо', toyHelp: 'Одна невелика іграшка',
    stickHelp: 'Разом 12 стіків. Змінюйте кількість кожного смаку',
    countError: 'Для цього набору потрібно обрати рівно 12 стіків',
    unavailable: 'Оформлення відкриється після затвердження складу',
    sample: 'Фотографії показують можливе наповнення. Фактичний склад відповідатиме вашому вибору.',
    specifications: 'Про набір', more: 'Інші фотографії'
  }
};

const flavorIds = ['tuna', 'chicken'];
const wetIds = ['royal', 'leonardo'];
const toyIds = ['mice', 'fish', 'mouse'];

const landingCopy = {
  ru: { eyebrow: 'CatManDog · Gift Box', title: 'Подарочный домик для кота', intro: 'Два способа наполнить маленький домик. Посмотрите фотографии и пример выбора состава; заказы откроем после окончательной проверки набора.', mixed: 'Churu, два пауча и игрушка', churu: '12 стиков Churu', action: 'Посмотреть набор', status: 'Превью' },
  es: { eyebrow: 'CatManDog · Gift Box', title: 'Casita regalo para tu gato', intro: 'Dos formas de llenar una pequeña casita. Mira las fotos y prueba la selección del contenido; abriremos los pedidos cuando terminemos la revisión.', mixed: 'Churu, dos sobres y un juguete', churu: '12 sticks Churu', action: 'Ver el set', status: 'Vista previa' },
  uk: { eyebrow: 'CatManDog · Gift Box', title: 'Подарунковий будиночок для кота', intro: 'Два способи наповнити маленький будиночок. Перегляньте фото й приклад вибору складу; замовлення відкриємо після остаточної перевірки.', mixed: 'Churu, два паучі та іграшка', churu: '12 стіків Churu', action: 'Переглянути набір', status: 'Попередній перегляд' }
};

export function giftBoxLanding(products, helpers) {
  const { escape, money, language, productHref } = helpers;
  const copy = landingCopy[language] || landingCopy.ru;
  const cards = ['cmd-gift-box-mix', 'cmd-gift-box-churu-12'].map((id, index) => {
    const product = products.find(item => item.id === id);
    if (!product) return '';
    const name = product.localized?.[language]?.name || product.name;
    const href = productHref(id);
    return `<a class="giftbox-landing-card" href="${href}"><img src="${escape(product.image.src)}" alt="${escape(name)}" loading="lazy"><span class="giftbox-landing-card-copy"><span class="eyebrow">${escape(copy.status)}</span><strong>${escape(index ? copy.churu : copy.mixed)}</strong><span>${money(product.price)}</span><span class="giftbox-landing-action">${escape(copy.action)}</span></span></a>`;
  }).join('');
  return `<div class="page giftbox-landing"><header class="giftbox-landing-intro"><span class="eyebrow">${escape(copy.eyebrow)}</span><h1>${escape(copy.title)}</h1><p>${escape(copy.intro)}</p></header><div class="giftbox-landing-grid">${cards}</div></div>`;
}

export function normalizeGiftBoxState(type, input = {}) {
  const photoIndex = Number.isInteger(input.photoIndex) && input.photoIndex >= 0 ? input.photoIndex : 0;
  if (type === 'churu_only') {
    const tuna = Number.isInteger(input.tuna) ? Math.max(0, Math.min(12, input.tuna)) : 6;
    const chicken = Number.isInteger(input.chicken) ? Math.max(0, Math.min(12, input.chicken)) : 6;
    return { type, photoIndex, tuna, chicken };
  }
  return {
    type,
    photoIndex,
    churu: flavorIds.includes(input.churu) ? input.churu : 'tuna',
    wetOne: wetIds.includes(input.wetOne) ? input.wetOne : 'royal',
    wetTwo: wetIds.includes(input.wetTwo) ? input.wetTwo : 'leonardo',
    toy: toyIds.includes(input.toy) ? input.toy : 'mice'
  };
}

const productImages = {
  tuna: ['tc-4e50c58957', 'tc-4e50c58957-stick', 'https://img.catmandog.es/assets/treats-care/editorial/tc-4e50c58957-v1.webp', '/media/churu-formats-2026-11-05/churu-tuna-stick.webp'],
  chicken: ['tc-0707caf730', 'tc-0707caf730-stick', 'https://img.catmandog.es/assets/treats-care/editorial/tc-0707caf730-v1.webp', '/media/churu-formats-2026-11-05/churu-chicken-stick.webp'],
  royal: ['rc-wet', 'rc-wet-85g', 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/rc-wet-85g-studio-v1.webp'],
  leonardo: ['leonardo-wet-pure-chicken', 'leonardo-wet-pure-chicken-85g', 'https://img.catmandog.es/assets/food/editorial/leonardo-variants-2026-11-28/leonardo-wet-pure-chicken-85g-studio-20261128.webp'],
  mice: ['yagu-7517019', null, 'https://img.catmandog.es/assets/yagu/editorial/7517019-v1.webp'],
  fish: ['yagu-7514629', null, 'https://img.catmandog.es/assets/yagu/editorial/7514629-v1.webp'],
  mouse: ['yagu-7514626', null, 'https://img.catmandog.es/assets/yagu/editorial/7514626-v1.webp']
};

function optionImage(id, products, sticks = false) {
  const [productId, variantId, fallbackImage, stickImage] = productImages[id] || [];
  const product = products?.find(item => item.id === productId);
  const variant = product?.variants?.find(item => item.id === variantId);
  return sticks ? variant?.image?.src || stickImage || product?.image?.src || fallbackImage
    : product?.image?.src || variant?.image?.src || fallbackImage;
}

function optionCards(field, ids, state, copy, products, escape) {
  return `<div class="giftbox-options" role="group" aria-label="${escape(copy[field] || copy.churuFlavor)}">${ids.map(id => {
    const image = optionImage(id, products);
    return `<button type="button" class="giftbox-option" data-giftbox-choice="${field}" data-giftbox-value="${id}" aria-pressed="${state[field] === id}">${image ? `<img src="${escape(image)}" alt="" loading="lazy">` : ''}<span>${escape(copy[id])}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button>`;
  }).join('')}</div>`;
}

function buildStep(number, title, help, content, escape) {
  return `<section class="giftbox-step"><div class="giftbox-step-heading"><span class="giftbox-step-number">${number}</span><div><h3>${escape(title)}</h3><p>${escape(help)}</p></div></div>${content}</section>`;
}

const stepIcon = direction => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14"/>${direction === 'plus' ? '<path d="M12 5v14"/>' : ''}</svg>`;

export function giftBoxDetail(product, state, helpers) {
  const { language, escape, imageBlock, money, crumbs, products, productHref } = helpers;
  const copy = text[language] || text.ru;
  const photos = Array.isArray(product.gallery) && product.gallery.length ? product.gallery : [product.image];
  const current = photos[Math.min(state.photoIndex, photos.length - 1)];
  const churuOnly = product.giftBoxType === 'churu_only';
  const fields = churuOnly
    ? `<div class="giftbox-counts">${flavorIds.map(id => {
      const image = optionImage(id, products, true);
      return `<div class="giftbox-count-card">${image ? `<img src="${escape(image)}" alt="" loading="lazy">` : ''}<span class="giftbox-count-name">${escape(copy[id])}</span><div class="giftbox-count-controls"><button type="button" data-giftbox-count="${id}" data-giftbox-delta="-1" aria-label="${escape(copy[id])} -" ${state[id] === 0 ? 'disabled' : ''}>${stepIcon('minus')}</button><strong aria-live="polite">${state[id]}</strong><button type="button" data-giftbox-count="${id}" data-giftbox-delta="1" aria-label="${escape(copy[id])} +" ${state[id] === 12 ? 'disabled' : ''}>${stepIcon('plus')}</button></div></div>`;
    }).join('')}</div>`
    : `<div class="giftbox-fields">
      ${buildStep(1, copy.churuFlavor, copy.churuHelp, optionCards('churu', flavorIds, state, copy, products, escape), escape)}
      ${buildStep(2, copy.wetOne, copy.wetHelp, optionCards('wetOne', wetIds, state, copy, products, escape), escape)}
      ${buildStep(3, copy.wetTwo, copy.wetHelp, optionCards('wetTwo', wetIds, state, copy, products, escape), escape)}
      ${buildStep(4, copy.toy, copy.toyHelp, optionCards('toy', toyIds, state, copy, products, escape), escape)}
    </div>`;
  const countError = churuOnly && state.tuna + state.chicken !== 12
    ? `<p class="giftbox-error" role="alert">${escape(copy.countError)}</p>` : '';
  const siblingId = churuOnly ? 'cmd-gift-box-mix' : 'cmd-gift-box-churu-12';
  const formatCards = [product.id, siblingId].map(id => {
    const item = products?.find(entry => entry.id === id);
    if (!item) return '';
    return `<a class="giftbox-format" href="${escape(productHref(id))}" ${id === product.id ? 'aria-current="page"' : ''}><img src="${escape(item.image.src)}" alt="" loading="lazy"><span>${escape(item.giftBoxType === 'churu_only' ? copy.churuFormat : copy.mixFormat)}</span></a>`;
  }).join('');
  const selectionImages = churuOnly ? flavorIds.map(id => ({ id, label: `${copy[id]} · ${state[id]} ${copy.sticks}`, image: optionImage(id, products, true) }))
    : [state.churu, state.wetOne, state.wetTwo, state.toy].map(id => ({ id, label: copy[id], image: optionImage(id, products) }));
  return `<div class="page giftbox-detail" data-giftbox-id="${escape(product.id)}">${crumbs(product.localized?.[language]?.name || product.name)}
    <div class="detail-grid">
      <div class="giftbox-gallery" aria-label="${escape(copy.gallery)}">
        <h2>${escape(copy.look)}</h2>
        ${imageBlock(current, 'detail-image')}
        <h2 class="visually-hidden">${escape(copy.more)}</h2>
        <div class="giftbox-thumbnails" role="group" aria-label="${escape(copy.gallery)}">${photos.map((photo, index) =>
          `<button type="button" data-giftbox-photo="${index}" aria-label="${escape(copy.image)} ${index + 1}" aria-pressed="${index === state.photoIndex}"><img src="${escape(photo.src)}" alt="" loading="lazy"></button>`).join('')}</div>
        <p class="giftbox-photo-note">${escape(copy.sample)}</p>
      </div>
      <div class="detail-copy giftbox-copy">
        <span class="eyebrow">CatManDog · Gift Box</span>
        <h1>${escape(product.localized?.[language]?.name || product.name)}</h1>
        <div class="giftbox-price-line"><div class="detail-price">${money(product.price)}</div><span class="giftbox-status">${escape(copy.draft)}</span></div>
        <p class="giftbox-intro">${escape(churuOnly ? copy.churuIntro : copy.intro)}</p>
        <div class="giftbox-format-picker"><h2>${escape(copy.format)}</h2><div>${formatCards}</div></div>
        <fieldset class="giftbox-fieldset"><legend>${escape(copy.start)}</legend>${churuOnly ? `<p class="giftbox-help">${escape(copy.stickHelp)}</p>` : ''}${fields}${countError}</fieldset>
        <div class="giftbox-selection"><h2>${escape(copy.complete)}</h2><div class="giftbox-selection-items">${selectionImages.map(item => `<span class="giftbox-selection-item">${item.image ? `<img src="${escape(item.image)}" alt="">` : ''}<span>${escape(item.label)}</span></span>`).join('')}</div></div>
        <button type="button" class="button" disabled>${escape(copy.unavailable)}</button>
        <p class="giftbox-preview">${escape(copy.preview)}</p>
        <p>${escape(product.localized?.[language]?.description || product.description)}</p>
        <details class="customer-product-details"><summary>${escape(copy.specifications)}</summary><ul>${(product.localized?.[language]?.details || product.details).map(detail => `<li>${escape(detail)}</li>`).join('')}</ul></details>
      </div>
    </div>
  </div>`;
}
