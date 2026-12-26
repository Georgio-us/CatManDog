import { giftCopy, giftSection } from './gift-collection.js';
import { productBreadcrumbs } from './product-navigation.js';
import { storefrontHref } from './storefront-language-routes.js';
import { catalogHeading } from './catalog-heading.js';
import { offerBadge, oldPrice } from './sku-offers.js';
import { churuGiftToy, giftBoxToyIds as toyIds } from './gift-box-configuration.js';

import {dogSets,dogChoices,dogCopy,dogItems,dogLabels,dogContents} from './dog-gifts.js';

const text = {
  ru: {
    intro: 'Churu, два пауча и игрушка уже в наборе. Состав можно изменить',
    churuIntro: 'В домике 12 стиков Churu. Сочетание вкусов можно изменить',
    draft: 'В продаже', unavailable: 'Распродано', buy: 'Добавить в корзину',
    gallery: 'Фотографии набора',
    image: 'Фото',
    price: 'Цена набора с IVA',
    mixedTitle: 'Выберите наполнение',
    churuTitle: 'Выберите вкусы для 12 стиков',
    churuFlavor: 'Вкус Churu',
    wetOne: 'Первый пауч', wetTwo: 'Второй пауч', toy: 'Игрушка',
    tuna: 'Тунец', chicken: 'Курица', cheese: 'Курица с сыром', scallop: 'Тунец с гребешком',
    royal: 'Royal Canin Sterilised 85 г', leonardo: 'Leonardo Pollo 85 г',
    'leonardo-wet-pure-chicken': 'Leonardo Finest Selection Pure Chicken 85 г',
    kittenJelly: 'Royal Canin Kitten в желе 85 г', kittenGravy: 'Royal Canin Kitten в соусе 85 г', persianPate: 'Royal Canin Persian паштет 85 г',
    mice: 'Duvo+ - две мышки', fish: 'Duvo+ - маленькая рыбка',
    mouse: 'Duvo+ - мышка с хвостиком',
    selected: 'Ваш набор', sticks: 'стиков',
    format: 'Выберите набор', mixFormat: '4 Churu + 2 пауча + игрушка', churuFormat: '12 стиков Churu',
    start: 'Наполнение',
    churuHelp: 'Упаковка из 4 стиков', wetHelp: 'Выберите два пауча по отдельности', toyHelp: 'Одна небольшая игрушка',
    stickHelp: 'Выбирайте любые вкусы. Для набора нужно 12 стиков',
    stickCount: 'Выбрано', stickCountOf: 'из 12',
    changeFlavor: 'Изменить вкус', changeCounts: 'Изменить количество стиков', changePouch: 'Заменить пауч', changeToy: 'Заменить игрушку', close: 'Свернуть',
    includedMouse: '1 мышка Duvo+',
    otherSet: 'Посмотреть другой набор',
    oneFlavor: '12 одного вкуса',
    countError: 'Для этого набора нужно выбрать ровно 12 стиков',
    specifications: 'Подробнее о наборе', more: 'Другие фотографии'
  },
  en: {
    intro: 'Your set includes Churu, two pouches and a toy.',
    churuIntro: 'Your gift house includes 12 Churu sticks. Choose your own mix of flavours.',
    draft: 'Available', unavailable: 'Sold out', buy: 'Add to basket',
    gallery: 'Gift set photos', image: 'Photo', price: 'Set price including VAT',
    mixedTitle: 'Choose the contents', churuTitle: 'Choose flavours for all 12 sticks',
    churuFlavor: 'Churu flavour', wetOne: 'First pouch', wetTwo: 'Second pouch', toy: 'Toy',
    tuna: 'Tuna', chicken: 'Chicken', cheese: 'Chicken with cheese', scallop: 'Tuna with scallop', royal: 'Royal Canin Sterilised 85 g',
    leonardo: 'Leonardo Chicken 85 g', mice: 'Duvo+ - two mice',
    'leonardo-wet-pure-chicken': 'Leonardo Finest Selection Pure Chicken 85 g',
    kittenJelly: 'Royal Canin Kitten in Jelly 85 g', kittenGravy: 'Royal Canin Kitten in Gravy 85 g', persianPate: 'Royal Canin Persian Loaf 85 g',
    fish: 'Duvo+ - small fish', mouse: 'Duvo+ - mouse with tail',
    selected: 'Your gift house', sticks: 'sticks',
    format: 'Choose your set', mixFormat: '4 Churu sticks + 2 pouches + toy', churuFormat: '12 Churu sticks',
    start: 'Contents', churuHelp: 'One pack of 4 sticks', wetHelp: 'Choose each pouch separately', toyHelp: 'One small toy',
    stickHelp: 'Mix and match flavours for a total of 12 sticks',
    stickCount: 'Selected', stickCountOf: 'of 12',
    changeFlavor: 'Change flavour', changeCounts: 'Change quantity', changePouch: 'Change pouch', changeToy: 'Change toy', close: 'Close',
    includedMouse: '1 Duvo+ mouse', otherSet: 'View the other set', oneFlavor: '12 of one flavour',
    countError: 'Choose exactly 12 sticks', specifications: 'About the set', more: 'More photos'
  },
  es: {
    intro: 'Churu, dos sobres y un juguete ya están en tu set. Puedes cambiar la combinación',
    churuIntro: 'Tu casita lleva 12 sticks Churu. Puedes cambiar la mezcla de sabores',
    draft: 'Disponible', unavailable: 'Agotado', buy: 'Añadir a la cesta',
    gallery: 'Fotos del set', image: 'Foto', price: 'Precio del set con IVA',
    mixedTitle: 'Elige el contenido', churuTitle: 'Elige los sabores de los 12 sticks',
    churuFlavor: 'Sabor de Churu', wetOne: 'Primer sobre', wetTwo: 'Segundo sobre', toy: 'Juguete',
    tuna: 'Atún', chicken: 'Pollo', cheese: 'Pollo con queso', scallop: 'Atún con vieira', royal: 'Royal Canin Sterilised 85 g',
    leonardo: 'Leonardo Pollo 85 g', mice: 'Duvo+ - dos ratones',
    'leonardo-wet-pure-chicken': 'Leonardo Finest Selection Pure Chicken 85 g',
    kittenJelly: 'Royal Canin Kitten en gelatina 85 g', kittenGravy: 'Royal Canin Kitten en salsa 85 g', persianPate: 'Royal Canin Persian paté 85 g',
    fish: 'Duvo+ - pez pequeño', mouse: 'Duvo+ - ratón con cola',
    selected: 'Tu casita', sticks: 'sticks',
    format: 'Elige tu set', mixFormat: '4 Churu + 2 sobres + juguete', churuFormat: '12 sticks Churu',
    start: 'Contenido',
    churuHelp: 'Un paquete de 4 sticks', wetHelp: 'Elige cada sobre por separado', toyHelp: 'Un juguete pequeño',
    stickHelp: 'Combina los sabores que quieras. El set lleva 12 sticks',
    stickCount: 'Elegidos', stickCountOf: 'de 12',
    changeFlavor: 'Cambiar sabor', changeCounts: 'Cambiar cantidades', changePouch: 'Cambiar sobre', changeToy: 'Cambiar juguete', close: 'Cerrar',
    includedMouse: '1 ratón Duvo+',
    otherSet: 'Ver el otro set',
    oneFlavor: '12 de un sabor',
    countError: 'Este set debe contener exactamente 12 sticks',
    specifications: 'Más sobre el set', more: 'Más fotos'
  },
  uk: {
    intro: 'Churu, два паучі та іграшка вже в наборі. Склад можна змінити',
    churuIntro: 'У будиночку 12 стіків Churu. Поєднання смаків можна змінити',
    draft: 'У продажу', unavailable: 'Розпродано', buy: 'Додати до кошика',
    gallery: 'Фотографії набору', image: 'Фото', price: 'Ціна набору з ПДВ',
    mixedTitle: 'Оберіть наповнення', churuTitle: 'Оберіть смаки для 12 стіків',
    churuFlavor: 'Смак Churu', wetOne: 'Перший пауч', wetTwo: 'Другий пауч', toy: 'Іграшка',
    tuna: 'Тунець', chicken: 'Курка', cheese: 'Курка із сиром', scallop: 'Тунець із гребінцем', royal: 'Royal Canin Sterilised 85 г',
    'leonardo-wet-pure-chicken': 'Leonardo Finest Selection Pure Chicken 85 г',
    leonardo: 'Leonardo Pollo 85 г', mice: 'Duvo+ - дві мишки',
    kittenJelly: 'Royal Canin Kitten у желе 85 г', kittenGravy: 'Royal Canin Kitten у соусі 85 г', persianPate: 'Royal Canin Persian паштет 85 г',
    fish: 'Duvo+ - маленька рибка', mouse: 'Duvo+ - мишка з хвостиком',
    selected: 'Ваш набір', sticks: 'стіків',
    format: 'Оберіть набір', mixFormat: '4 Churu + 2 паучі + іграшка', churuFormat: '12 стіків Churu',
    start: 'Наповнення',
    churuHelp: 'Упаковка з 4 стіків', wetHelp: 'Оберіть кожен пауч окремо', toyHelp: 'Одна невелика іграшка',
    stickHelp: 'Поєднуйте будь-які смаки. Для набору потрібно 12 стіків',
    stickCount: 'Обрано', stickCountOf: 'із 12',
    changeFlavor: 'Змінити смак', changeCounts: 'Змінити кількість стіків', changePouch: 'Замінити пауч', changeToy: 'Замінити іграшку', close: 'Згорнути',
    includedMouse: '1 мишка Duvo+',
    otherSet: 'Переглянути інший набір',
    oneFlavor: '12 одного смаку',
    countError: 'Для цього набору потрібно обрати рівно 12 стіків',
    specifications: 'Докладніше про набір', more: 'Інші фотографії'
  }
};

const flavorIds = ['tuna', 'chicken', 'cheese', 'scallop'];
// The 85 g Leonardo pouches below are saleable in the live catalog; most are supplier-orderable.
const leonardoWetIds = [
  'leonardo-wet-pure-chicken', 'leonardo-wet-kitten', 'leonardo-wet-rabbit',
  'leonardo-wet-buffalo', 'leonardo-wet-duck-cheese', 'leonardo-wet-fish-shrimp',
  'leonardo-wet-lamb-cranberry', 'leonardo-wet-meat-menu', 'leonardo-wet-pheasant',
  'leonardo-wet-poultry-egg', 'leonardo-wet-pure-beef', 'leonardo-wet-pure-turkey',
  'leonardo-wet-senior-chicken', 'leonardo-wet-senior-beef',
  'leonardo-wet-trout-catnip', 'leonardo-wet-beef-vegetables',
  'leonardo-wet-venison-blueberries'
];
const wetIds = ['royal', 'kittenJelly', 'kittenGravy', 'persianPate', ...leonardoWetIds];

const landingCopy = {
  ru: { eyebrow: 'CatManDog · Gift Box', title: 'Подарочный домик для кота', intro: 'Два варианта наполнения по 14,99 €', mixed: 'С паучами и игрушкой', mixedContents: '4 стика Churu · 2 пауча · игрушка', churu: 'Ассортимент Churu', churuContents: '12 стиков · 4 вкуса на выбор · игрушка', mixedPreview: 'Внутри набора', churuPreview: 'Вкусы и игрушка', mixedLabels: ['Churu', 'Пауч 1', 'Пауч 2', 'Игрушка'], churuLabels: ['Тунец', 'Курица', 'С сыром', 'С гребешком'], action: 'Выбрать наполнение' },
  en: { eyebrow: 'CatManDog · Gift Box', title: 'A gift house for your cat', intro: 'Two sets to choose from, €14.99 each', mixed: 'Pouches and a toy', mixedContents: '4 Churu sticks · 2 pouches · toy', churu: 'Churu selection', churuContents: '12 sticks · 4 flavours to choose from · toy', mixedPreview: 'Inside the set', churuPreview: 'Flavours and toy', mixedLabels: ['Churu', 'Pouch 1', 'Pouch 2', 'Toy'], churuLabels: ['Tuna', 'Chicken', 'Cheese', 'Scallop'], action: 'Choose contents' },
  es: { eyebrow: 'CatManDog · Gift Box', title: 'Casita regalo para tu gato', intro: 'Dos opciones de contenido por 14,99 €', mixed: 'Con sobres y juguete', mixedContents: '4 sticks Churu · 2 sobres · juguete', churu: 'Surtido Churu', churuContents: '12 sticks · 4 sabores a elegir · juguete', mixedPreview: 'Dentro del set', churuPreview: 'Sabores y juguete', mixedLabels: ['Churu', 'Sobre 1', 'Sobre 2', 'Juguete'], churuLabels: ['Atún', 'Pollo', 'Queso', 'Vieira'], action: 'Elegir el contenido' },
  uk: { eyebrow: 'CatManDog · Gift Box', title: 'Подарунковий будиночок для кота', intro: 'Два варіанти наповнення по 14,99 €', mixed: 'Із паучами та іграшкою', mixedContents: '4 стіки Churu · 2 паучі · іграшка', churu: 'Асортимент Churu', churuContents: '12 стіків · 4 смаки на вибір · іграшка', mixedPreview: 'У наборі', churuPreview: 'Смаки та іграшка', mixedLabels: ['Churu', 'Пауч 1', 'Пауч 2', 'Іграшка'], churuLabels: ['Тунець', 'Курка', 'Із сиром', 'Із гребінцем'], action: 'Обрати наповнення' }
};

export function churuGiftCartLabel(product, configuration, language) {
  if (Object.hasOwn(dogSets,product?.id) && configuration?.snack)
    return dogContents(configuration,language).join(' · ');
  if (product?.giftBoxType !== 'churu_only' || !configuration) return null;
  const copy = text[language] || text.ru;
  const productCopy = product.localized[language] || product.localized.ru;
  const toy = configuration.toy;
  const name = toyIds.includes(toy) && toy !== churuGiftToy ? copy[toy] : copy.includedMouse;
  return `${productCopy.cartLabel} · ${name}`;
}

export function giftBoxLanding(products, helpers) {
  const {language,escape,pet='cat'}=helpers;
  const copy=giftCopy[language] || giftCopy.es;
  const trail=[{label:copy.home,href:storefrontHref('/',language)}];
  if(pet!=='all') trail.push({label:copy.title,href:storefrontHref('/regalos',language)});
  trail.push({label:pet==='all'?copy.title:copy[pet]});
  const nav=`<nav class="gift-trail">${productBreadcrumbs(trail,escape)}</nav>`;
  if(pet!=='all') return nav+giftGroup(products,helpers);
  return `<div class="page giftbox-landing gift-hub" data-no-translate>${nav}
    <header class="giftbox-landing-intro"><h1>${copy.title}</h1></header>
    ${['cat','dog'].map(kind=>giftGroup(products,{...helpers,pet:kind,combined:true})).join('')}
  </div>`;
}

function giftGroup(products, helpers) {
  const { escape, money, language, productHref } = helpers;
  const copy = landingCopy[language] || landingCopy.ru;
  const dog = helpers.pet === 'dog';
  const dc=dogCopy[language] || dogCopy.ru;
  const ids = dog ? Object.keys(dogSets) : ['cmd-gift-box-mix', 'cmd-gift-box-churu-12'];
  const showIntro = ids.every(id => products.find(item => item.id === id)?.price === 14.99);
  const cards = ids.map((id, index) => {
    const product = products.find(item => item.id === id);
    if (!product) return '';
    const name = catalogHeading(product.id, language, product.localized?.[language]?.name || product.name);
    const href = productHref(id);
    const image = product.landingImage || product.image;
    const previewIds = dog ? ['training',...Object.values(dogSets[id])] : index ? ['tuna', 'chicken', 'cheese', 'scallop', churuGiftToy] : ['tuna', 'royal', 'leonardo-wet-pure-chicken', 'mice'];
    const previewLabels = dog ? ['Training Treats','True Origins Wild',...({
      ru:[['Mini Adult','Косточка Duvo+'],['Курица и тыква','Канат Trixie']],
      uk:[['Mini Adult','Кісточка Duvo+'],['Курка й гарбуз','Канат Trixie']],
      en: [['Mini Adult',"Duvo+ bone"],["Chicken and pumpkin","Trixie rope toy"]],
      es:[['Mini Adult','Hueso Duvo+'],['Pollo y calabaza','Cuerda Trixie']]
    }[language] || [dc.slice(5,7),dc.slice(5,7)])[index]] : index ? [...copy.churuLabels, copy.mixedLabels[3]] : copy.mixedLabels;
    const previews = previewIds.map((item, itemIndex) => {
      const src = optionImage(item, products, !dog && Boolean(index));
      return `<span class="giftbox-landing-preview-item">${src ? `<img src="${escape(src)}" alt="" loading="lazy">` : ''}<span>${escape(previewLabels[itemIndex])}</span></span>`;
    }).join('');
    return `<a class="giftbox-landing-card" href="${href}"><img class="giftbox-landing-photo" src="${escape(image.src)}" alt="${escape(name)}" width="1254" height="1254" loading="lazy"><span class="giftbox-landing-card-copy"><strong>${escape(dog ? (index?'Play':'Classic')+' · '+dc[index+1].toLowerCase() : index ? copy.churu : copy.mixed)}</strong><span class="giftbox-landing-contents">${escape(dog ? dc[3] : index ? copy.churuContents : copy.mixedContents)}</span><span class="giftbox-landing-preview"><span class="giftbox-landing-preview-title">${escape(!dog && index ? copy.churuPreview : copy.mixedPreview)}</span><span class="giftbox-landing-preview-items${!dog && index ? ' giftbox-landing-preview-items-churu' : ''}">${previews}</span></span><span class="giftbox-landing-footer"><span class="giftbox-landing-price">${money(product.price)}${oldPrice(product,money)}${offerBadge(product)}</span><span class="giftbox-landing-action">${escape(copy.action)} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span></span></span></a>`;
  }).join('');
  if(helpers.combined) {
    const pet=helpers.pet;
    return `<section id="${giftSection(pet)}" class="gift-group${dog?' dog-landing':''}">
      <h2>${giftCopy[language][pet]}</h2><div class="giftbox-landing-grid">${cards}</div>
    </section>`;
  }
  return `<div class="page giftbox-landing${dog ? ' dog-landing' : ''}"><header class="giftbox-landing-intro"><span class="eyebrow">${escape(copy.eyebrow)}</span><h1>${escape(dog ? dc[0] : copy.title)}</h1>${showIntro ? `<p>${escape(copy.intro)}</p>` : ''}</header><div class="giftbox-landing-grid">${cards}</div></div>`;
}

export function normalizeGiftBoxState(type, input = {}) {
  const photoIndex = Number.isInteger(input.photoIndex) && input.photoIndex >= 0 ? input.photoIndex : 0;
  if (Object.hasOwn(dogSets,type)) {
    const state={ type, photoIndex, editField:input.editField || '' };
    for (const [field,values] of Object.entries(dogChoices))
      state[field]=values.includes(input[field]) ? input[field] : dogSets[type][field];
    return state;
  }
  if (type === 'churu_only') {
    const tuna = Number.isInteger(input.tuna) ? Math.max(0, Math.min(12, input.tuna)) : 6;
    const chicken = Number.isInteger(input.chicken) ? Math.max(0, Math.min(12, input.chicken)) : 6;
    const cheese = Number.isInteger(input.cheese) ? Math.max(0, Math.min(12, input.cheese)) : 0;
    const scallop = Number.isInteger(input.scallop) ? Math.max(0, Math.min(12, input.scallop)) : 0;
    return { type, photoIndex, tuna, chicken, cheese, scallop,
      toy: toyIds.includes(input.toy) ? input.toy : churuGiftToy,
      editField: ['flavors', 'toy', ...flavorIds.map(id => `flavor-${id}`)].includes(input.editField) ? input.editField : '' };
  }
  return {
    type,
    photoIndex,
    churu: flavorIds.includes(input.churu) ? input.churu : 'tuna',
    wetOne: wetIds.includes(input.wetOne) ? input.wetOne : 'royal',
    wetTwo: wetIds.includes(input.wetTwo) ? input.wetTwo : 'leonardo-wet-pure-chicken',
    toy: toyIds.includes(input.toy) ? input.toy : 'mice',
    editField: ['churu', 'wetOne', 'wetTwo', 'toy'].includes(input.editField) ? input.editField : ''
  };
}

export function replaceGiftBoxFlavor(state, from, to) {
  if (state.type !== 'churu_only' || !flavorIds.includes(from) || !flavorIds.includes(to) ||
      !state[from] || (from !== to && state[from] + state[to] > 12)) return state;
  return normalizeGiftBoxState('churu_only', from === to ? { ...state, editField: '' } :
    { ...state, [from]: 0, [to]: state[from] + state[to], editField: '' });
}

const productImages = {
  tuna: ['tc-4e50c58957', 'tc-4e50c58957-stick', 'https://img.catmandog.es/assets/treats-care/editorial/tc-4e50c58957-v1.webp', '/media/gift-box-2026-11-28/churu-sticks-gray-v2/churu-tuna-stick-gray-v2.webp'],
  chicken: ['tc-0707caf730', 'tc-0707caf730-stick', 'https://img.catmandog.es/assets/treats-care/editorial/tc-0707caf730-v1.webp', '/media/gift-box-2026-11-28/churu-sticks-gray-v2/churu-chicken-stick-gray-v2.webp'],
  cheese: ['tc-dc3d6d94c2', 'tc-dc3d6d94c2-stick', 'https://img.catmandog.es/assets/merchant/ai-origin-v1/tc-dc3d6d94c2-reference-pack-3a73e0ed.webp', '/media/gift-box-2026-11-28/churu-sticks-gray-v2/churu-cheese-stick-gray-v2.webp'],
  scallop: ['tc-768abf17c2', 'tc-768abf17c2-stick', 'https://img.catmandog.es/assets/merchant/ai-origin-v1/tc-768abf17c2-reference-pack-2a07e1dc.webp', '/media/gift-box-2026-11-28/churu-sticks-gray-v2/churu-scallop-stick-gray-v2.webp'],
  royal: ['rc-wet', 'rc-wet-85g', 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/rc-wet-85g-studio-v1.webp'],
  kittenJelly: [null, 'rc-kitten-jelly-85g', 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/rc-kitten-jelly-85g-studio-v1.webp'],
  kittenGravy: [null, 'royalcanin-93e8aeca-85g', 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/royalcanin-93e8aeca-85g-studio-v1.webp'],
  persianPate: [null, 'royalcanin-676d439a-85g', 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/royalcanin-676d439a-85g-studio-v1.webp'],
  'leonardo-wet-pure-chicken': ['leonardo-wet-pure-chicken', 'leonardo-wet-pure-chicken-85g', 'https://img.catmandog.es/assets/food/editorial/leonardo-variants-2026-11-28/leonardo-wet-pure-chicken-85g-studio-20261128.webp'],
  mice: ['yagu-7517019', null, 'https://img.catmandog.es/assets/yagu/editorial/7517019-v1.webp'],
  fish: ['yagu-7514629', null, 'https://img.catmandog.es/assets/yagu/editorial/7514629-v1.webp'],
  mouse: ['yagu-7514626', null, 'https://img.catmandog.es/assets/yagu/editorial/7514626-v1.webp']
};

function optionImage(id, products, sticks = false) {
  if (Object.hasOwn(dogItems,id)) return dogItems[id][1];
  const [productId, variantId, fallbackImage, stickImage] = productImages[id] || [];
  const product = products?.find(item => item.id === (productId || id));
  const variant = product?.variants?.find(item => item.id === variantId);
  return sticks ? stickImage || variant?.image?.src || product?.image?.src || fallbackImage
    : product?.image?.src || variant?.image?.src || fallbackImage;
}

function optionCards(field, ids, selected, groupLabel, copy, products, escape, sticks) {
  return `<div class="giftbox-options" role="group" aria-label="${escape(groupLabel)}">${ids.map(id => {
    const image = optionImage(id, products, sticks);
    const label = copy[id] || products?.find(item => item.id === id)?.name || id;
    return `<button type="button" class="giftbox-option" data-giftbox-choice="${field}" data-giftbox-value="${id}" aria-pressed="${selected === id}">${image ? `<img src="${escape(image)}" alt="" loading="lazy">` : ''}<span>${escape(label)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button>`;
  }).join('')}</div>`;
}

const stepIcon = direction => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14"/>${direction === 'plus' ? '<path d="M12 5v14"/>' : ''}</svg>`;

function componentValue(label, selected, image, escape) {
  return `${image ? `<img src="${escape(image)}" alt="" loading="lazy">` : ''}<span class="giftbox-component-value"><small>${escape(label)}</small><strong>${escape(selected)}</strong></span>`;
}

function editRow(field, label, selected, image, state, action, copy, escape) {
  const open = state.editField === field;
  return `<button type="button" class="giftbox-component-head" data-giftbox-edit="${field}" aria-expanded="${open}">${componentValue(label, selected, image, escape)}<span class="giftbox-edit-action">${escape(open ? copy.close : action)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button>`;
}

function selectionRow(field, label, ids, state, copy, products, escape, stickFlavor = null) {
  const id = stickFlavor || state[field];
  const image = optionImage(id, products, Boolean(stickFlavor));
  const selectedLabel = copy[id] || products?.find(item => item.id === id)?.name || id;
  const action = stickFlavor || field === 'churu' || field === 'snack' ? copy.changeFlavor : field === 'toy' ? copy.changeToy : copy.changePouch;
  return `<section class="giftbox-component">${editRow(field, label, selectedLabel, image, state, action, copy, escape)}${state.editField === field ? optionCards(field, ids, id, label, copy, products, escape, Boolean(stickFlavor)) : ''}</section>`;
}

const availableWetIds = products => wetIds.filter(id => !id.startsWith('leonardo-wet-') ||
  products?.some(item => item.id === id && item.variants?.some(variant =>
    variant.id.endsWith('-85g') && variant.availableForCart !== false && variant.saleStatus !== 'unavailable')));

function stickUnit(count, language) {
  if (language === 'en') return count === 1 ? 'stick' : 'sticks';
  if (language === 'es') return 'sticks';
  const forms = language === 'uk'
    ? { one: 'стік', few: 'стіки', many: 'стіків', other: 'стіка' }
    : { one: 'стик', few: 'стика', many: 'стиков', other: 'стика' };
  return forms[new Intl.PluralRules(language === 'uk' ? 'uk' : 'ru').select(count)];
}

export function giftBoxDetail(product, state, helpers) {
  const { language, escape, imageBlock, money, crumbs, products, productHref, canBuy } = helpers;
  const copy = text[language] || text.ru;
  const photos = Array.isArray(product.gallery) && product.gallery.length ? product.gallery : [product.image];
  const current = photos[Math.min(state.photoIndex, photos.length - 1)];
  const churuOnly = product.giftBoxType === 'churu_only';
  const chosenCount = flavorIds.reduce((sum, id) => sum + state[id], 0);
  const dog = Object.hasOwn(dogSets,product.id);
  const dc=dogCopy[language] || dogCopy.ru;
  const dogText={...copy,...dogLabels(language),changePouch:dc[7]};
  const toyRow = dog ? '' : selectionRow('toy', copy.toy, toyIds, state,
    churuOnly ? { ...copy, [churuGiftToy]: copy.includedMouse } : copy, products, escape);
  const fields = dog ? [
    `<section class="giftbox-component"><div class="giftbox-component-head giftbox-fixed">${componentValue(dc[4],dogText.training,dogItems.training[1],escape)}</div></section>`,
    ...Object.entries(dogChoices).map(([field,ids],i)=>selectionRow(field,['True Origins Wild',dc[5],dc[6]][i],ids,state,dogText,products,escape))
  ].join('') : churuOnly ? flavorIds.filter(id => state[id] > 0).map(id => {
    const label = `${copy.churuFlavor} · ${state[id]} ${stickUnit(state[id], language)}`;
    const alternatives = flavorIds.filter(other => other === id || state[id] + state[other] <= 12);
    return selectionRow(`flavor-${id}`, label, alternatives, state, copy, products, escape, id);
  }).join('') : [
    selectionRow('churu', copy.churuFlavor, flavorIds, state, copy, products, escape),
    selectionRow('wetOne', copy.wetOne, availableWetIds(products), state, copy, products, escape),
    selectionRow('wetTwo', copy.wetTwo, availableWetIds(products), state, copy, products, escape)
  ].join('');
  const adjustCounts = churuOnly ? `<div class="giftbox-adjust-counts">
    <button type="button" class="giftbox-adjust-counts-button" data-giftbox-edit="flavors" aria-expanded="${state.editField === 'flavors'}">${escape(state.editField === 'flavors' ? copy.close : copy.changeCounts)}</button>
    ${state.editField === 'flavors' ? `<p class="giftbox-help">${escape(copy.stickHelp)}</p><p class="giftbox-count-total" aria-live="polite">${escape(copy.stickCount)} ${chosenCount} ${escape(copy.stickCountOf)}</p><div class="giftbox-flavor-presets" role="group" aria-label="${escape(copy.oneFlavor)}">${flavorIds.map(id => `<button type="button" data-giftbox-preset="${id}">${escape(copy[id])} × 12</button>`).join('')}</div><div class="giftbox-counts">${flavorIds.map(id => {
      const image = productImages[id]?.[3];
      return `<div class="giftbox-count-card">${image ? `<img src="${escape(image)}" alt="" loading="lazy">` : ''}<span class="giftbox-count-name">${escape(copy[id])}</span><div class="giftbox-count-controls"><button type="button" data-giftbox-count="${id}" data-giftbox-delta="-1" aria-label="${escape(copy[id])} -" ${state[id] === 0 ? 'disabled' : ''}>${stepIcon('minus')}</button><strong aria-live="polite">${state[id]}</strong><button type="button" data-giftbox-count="${id}" data-giftbox-delta="1" aria-label="${escape(copy[id])} +" ${state[id] === 12 ? 'disabled' : ''}>${stepIcon('plus')}</button></div></div>`;
    }).join('')}</div>` : ''}</div>` : '';
  const countError = churuOnly && chosenCount !== 12
    ? `<p class="giftbox-error" role="alert">${escape(copy.countError)}</p>` : '';
  const siblingId = dog ? Object.keys(dogSets).find(id=>id!==product.id) : churuOnly ? 'cmd-gift-box-mix' : 'cmd-gift-box-churu-12';
  return `<div class="page giftbox-detail${dog ? ' dog-detail' : ''}" data-giftbox-id="${escape(product.id)}">${crumbs(catalogHeading(product.id, language, product.localized?.[language]?.name || product.name))}
    <div class="detail-grid">
      <div class="giftbox-gallery" aria-label="${escape(copy.gallery)}">
        ${imageBlock({...current, alt: catalogHeading(product.id, language, product.localized?.[language]?.name || product.name) + (state.photoIndex ? ' - ' + copy.image + ' ' + (state.photoIndex + 1) : '')}, 'detail-image')}
        <h2 class="visually-hidden">${escape(copy.more)}</h2>
        <div class="giftbox-thumbnails" role="group" aria-label="${escape(copy.gallery)}">${photos.map((photo, index) =>
          `<button type="button" data-giftbox-photo="${index}" aria-label="${escape(copy.image)} ${index + 1}" aria-pressed="${index === state.photoIndex}"><img src="${escape(photo.src)}" alt="" loading="lazy"></button>`).join('')}</div>
      </div>
      <div class="detail-copy giftbox-copy">
        <span class="eyebrow">CatManDog</span>
        <h1>${escape(catalogHeading(product.id, language, product.localized?.[language]?.name || product.name))}</h1>
        <div class="giftbox-price-line"><div class="detail-price">${money(product.price)}${oldPrice(product,money)}${offerBadge(product)}</div><span class="giftbox-status">${escape(canBuy?.(product) === false ? copy.unavailable : copy.draft)}</span></div>
        <div class="giftbox-builder"><h2>${escape(copy.start)}</h2><div class="giftbox-fields">${fields}${toyRow}</div>${adjustCounts}${countError}${dog ? `<small>${escape(dc[9])}</small>` : ''}</div>
        <div class="giftbox-purchase-actions">
          <button type="button" class="button giftbox-buy" data-giftbox-buy="${escape(product.id)}" ${churuOnly && chosenCount !== 12 || canBuy?.(product) === false ? 'disabled' : ''}>${escape(copy.buy)} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16l-1.5 13h-13L4 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg></button>
          <a class="giftbox-other-set" href="${escape(productHref(siblingId))}">${escape(copy.otherSet)} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a>
        </div>
        <details class="customer-product-details"><summary>${escape(copy.specifications)}</summary><p>${escape(product.localized?.[language]?.description || product.description)}</p><ul>${(dog ? dogContents(state,language) : product.localized?.[language]?.details || product.details).map(detail => `<li>${escape(detail)}</li>`).join('')}</ul></details>
      </div>
    </div>
  </div>`;
}
