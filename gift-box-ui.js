const text = {
  ru: {
    intro: 'Соберите маленький праздник для кота',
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
    selected: 'Ваш выбор', sticks: 'стиков',
    countError: 'Для этого набора нужно выбрать ровно 12 стиков',
    unavailable: 'Оформление откроется после утверждения состава',
    sample: 'Фотографии показывают возможное наполнение. Фактический состав будет соответствовать вашему выбору.',
    specifications: 'О наборе', more: 'Другие фотографии'
  },
  es: {
    intro: 'Prepara una pequeña sorpresa para tu gato',
    draft: 'Ficha en preparación',
    preview: 'Las opciones de contenido son una vista previa. La compra se abrirá tras confirmar la disponibilidad y el control del inventario.',
    gallery: 'Fotos del set', image: 'Foto', price: 'Precio del set con IVA',
    mixedTitle: 'Elige el contenido', churuTitle: 'Elige los sabores de los 12 sticks',
    churuFlavor: 'Sabor de Churu', wetOne: 'Primer sobre', wetTwo: 'Segundo sobre', toy: 'Juguete',
    tuna: 'Atún', chicken: 'Pollo', royal: 'Royal Canin Sterilised 85 g',
    leonardo: 'Leonardo Pollo 85 g', mice: 'Duvo+ - dos ratones',
    fish: 'Duvo+ - pez pequeño', mouse: 'Duvo+ - ratón con cola',
    selected: 'Tu selección', sticks: 'sticks',
    countError: 'Este set debe contener exactamente 12 sticks',
    unavailable: 'La compra se abrirá cuando confirmemos el contenido',
    sample: 'Las fotos muestran posibles combinaciones. Prepararemos el contenido según tu elección.',
    specifications: 'Sobre el set', more: 'Más fotos'
  },
  uk: {
    intro: 'Зберіть маленьке свято для кота',
    draft: 'Картку готуємо до запуску',
    preview: 'Варіанти наповнення нижче - попередній макет. Купівля стане доступною після перевірки товарів і складського обліку.',
    gallery: 'Фотографії набору', image: 'Фото', price: 'Ціна набору з ПДВ',
    mixedTitle: 'Оберіть наповнення', churuTitle: 'Оберіть смаки для 12 стіків',
    churuFlavor: 'Смак Churu', wetOne: 'Перший пауч', wetTwo: 'Другий пауч', toy: 'Іграшка',
    tuna: 'Тунець', chicken: 'Курка', royal: 'Royal Canin Sterilised 85 г',
    leonardo: 'Leonardo Pollo 85 г', mice: 'Duvo+ - дві мишки',
    fish: 'Duvo+ - маленька рибка', mouse: 'Duvo+ - мишка з хвостиком',
    selected: 'Ваш вибір', sticks: 'стіків',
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

const choice = (field, ids, state, copy, escape) =>
  `<select data-giftbox-choice="${field}" id="giftbox-${field}">${ids.map(id =>
    `<option value="${id}" ${state[field] === id ? 'selected' : ''}>${escape(copy[id])}</option>`).join('')}</select>`;

export function giftBoxDetail(product, state, helpers) {
  const { language, escape, imageBlock, money, crumbs } = helpers;
  const copy = text[language] || text.ru;
  const photos = Array.isArray(product.gallery) && product.gallery.length ? product.gallery : [product.image];
  const current = photos[Math.min(state.photoIndex, photos.length - 1)];
  const churuOnly = product.giftBoxType === 'churu_only';
  const fields = churuOnly
    ? `<div class="giftbox-counts">${flavorIds.map(id => `<label for="giftbox-${id}">${escape(copy[id])}<input id="giftbox-${id}" type="number" min="0" max="12" inputmode="numeric" data-giftbox-count="${id}" value="${state[id]}"></label>`).join('')}</div>`
    : `<div class="giftbox-fields">
      <label for="giftbox-churu">${escape(copy.churuFlavor)}${choice('churu', flavorIds, state, copy, escape)}</label>
      <label for="giftbox-wetOne">${escape(copy.wetOne)}${choice('wetOne', wetIds, state, copy, escape)}</label>
      <label for="giftbox-wetTwo">${escape(copy.wetTwo)}${choice('wetTwo', wetIds, state, copy, escape)}</label>
      <label for="giftbox-toy">${escape(copy.toy)}${choice('toy', toyIds, state, copy, escape)}</label>
    </div>`;
  const selected = churuOnly
    ? `<li>${escape(copy.tuna)} - ${state.tuna} ${escape(copy.sticks)}</li><li>${escape(copy.chicken)} - ${state.chicken} ${escape(copy.sticks)}</li>`
    : `<li>Churu 4 × 14 г - ${escape(copy[state.churu])}</li><li>${escape(copy[state.wetOne])}</li><li>${escape(copy[state.wetTwo])}</li><li>${escape(copy[state.toy])}</li>`;
  const countError = churuOnly && state.tuna + state.chicken !== 12
    ? `<p class="giftbox-error" role="alert">${escape(copy.countError)}</p>` : '';
  return `<div class="page giftbox-detail" data-giftbox-id="${escape(product.id)}">${crumbs(product.localized?.[language]?.name || product.name)}
    <div class="detail-grid">
      <div class="giftbox-gallery" aria-label="${escape(copy.gallery)}">
        ${imageBlock(current, 'detail-image')}
        <h2 class="visually-hidden">${escape(copy.more)}</h2>
        <div class="giftbox-thumbnails" role="group" aria-label="${escape(copy.gallery)}">${photos.map((photo, index) =>
          `<button type="button" data-giftbox-photo="${index}" aria-label="${escape(copy.image)} ${index + 1}" aria-pressed="${index === state.photoIndex}"><img src="${escape(photo.src)}" alt="" loading="lazy"></button>`).join('')}</div>
        <p class="giftbox-photo-note">${escape(copy.sample)}</p>
      </div>
      <div class="detail-copy giftbox-copy">
        <span class="eyebrow">CatManDog · Gift Box</span>
        <h1>${escape(product.localized?.[language]?.name || product.name)}</h1>
        <p class="giftbox-status">${escape(copy.draft)}</p>
        <div class="detail-price">${money(product.price)}</div>
        <p class="retail-note">${escape(copy.price)}</p>
        <p>${escape(product.localized?.[language]?.description || product.description)}</p>
        <p class="giftbox-preview">${escape(copy.preview)}</p>
        <fieldset class="giftbox-fieldset"><legend>${escape(churuOnly ? copy.churuTitle : copy.mixedTitle)}</legend>${fields}${countError}</fieldset>
        <div class="giftbox-selection"><h2>${escape(copy.selected)}</h2><ul>${selected}</ul></div>
        <button type="button" class="button" disabled>${escape(copy.unavailable)}</button>
        <details class="customer-product-details"><summary>${escape(copy.specifications)}</summary><ul>${(product.localized?.[language]?.details || product.details).map(detail => `<li>${escape(detail)}</li>`).join('')}</ul></details>
      </div>
    </div>
  </div>`;
}
