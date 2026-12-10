const productUrl = 'https://www.royalcanin.com/es/dogs/products/retail-products/sporting-life-trail-4300-2782';
const b2bUrl = 'https://webshop.royalcanin.com/es/es/es-2782802-sport-life-energy-4300-15kg';
const imageUrl = 'https://img.catmandog.es/assets/food/royal-canin-energy-4300/rc-energy-4300-15kg-studio-v1.webp';

const name = 'Royal Canin Sporting Life Trail 4300 15 кг';
const description = 'Royal Canin Sporting Life Trail 4300 - полнорационный сухой корм для взрослых собак, которые долго и интенсивно двигаются. Рацион содержит 28 % белка и 21 % жира; углеводы дают энергию в начале нагрузки, а жиры помогают поддерживать активность дольше. Мешок 15 кг доступен под заказ.';
const details = ['Для взрослых спортивных и рабочих собак', '28 % белка и 21 % жира', 'Мешок 15 кг'];
const esDescription = 'Royal Canin Sporting Life Trail 4300 es un pienso completo para perros adultos con largos periodos de actividad sostenida. Aporta un 28 % de proteínas y un 21 % de grasas: los hidratos de carbono proporcionan energía al inicio del ejercicio y las grasas contribuyen durante la actividad prolongada. Saco de 15 kg disponible por encargo.';
const esDetails = ['Para perros adultos deportivos y de trabajo', '28 % de proteínas y 21 % de grasas', 'Saco de 15 kg'];
const ukDescription = 'Royal Canin Sporting Life Trail 4300 - повнораціонний сухий корм для дорослих собак із тривалими періодами активності. Раціон містить 28 % білка та 21 % жиру: вуглеводи дають енергію на початку навантаження, а жири допомагають підтримувати активність довше. Мішок 15 кг доступний під замовлення.';
const ukDetails = ['Для дорослих спортивних і робочих собак', '28 % білка та 21 % жиру', 'Мішок 15 кг'];
const image = { src: imageUrl, presentation: 'editorial', generated: true,
  alt: 'Royal Canin Sporting Life Trail 4300 - мешок сухого корма 15 кг на светло-сером фоне' };

export const royalCaninEnergy4300 = {
  id: 'rc-energy-4300-15kg', name, brand: 'Royal Canin', category: 'Корм',
  pet: 'dog', foodType: 'dry', isReal: true, isNew: true,
  tag: 'Для активных собак', optionLabel: 'Фасовка',
  description, details, image,
  imageSource: { name: 'Royal Canin', pageUrl: productUrl, url: 'https://cdn.royalcanin-weshare-online.io/ISEia2QBaxEApS7LG_EP/v76/lhn-2014-packshots-dry-sport-trail-packshot' },
  productSource: { name: 'Royal Canin', url: productUrl, kind: 'manufacturer' },
  defaultVariantId: 'rc-energy-4300-15kg', weight: '15 кг', sizes: ['15 кг'],
  variants: [{
    id: 'rc-energy-4300-15kg', label: '15 кг', weight: '15 кг',
    packageWeightKg: 15, sizes: ['15 кг'], ean: '3182550837958',
    supplierCode: '2782802', image, description, details,
    price: 94.99, priceStatus: 'confirmed',
    retailPrice: { amount: 94.99, currency: 'EUR', status: 'confirmed',
      sourceName: 'Решение владельца', checkedAt: '2026-12-10', shippingIncluded: false },
    saleStatus: 'available', availabilityStatus: 'source_on_demand',
    purchasePrice: null, purchasePriceStatus: 'pending',
    purchaseQuote: { amountExVat: 71.83, currency: 'EUR', supplier: 'Royal Canin',
      supplierCode: '2782802', checkedAt: '2026-12-10', taxRatePercent: 10,
      sourceUrl: b2bUrl }
  }]
};

export const royalCaninEnergy4300Editorial = {
  'rc-energy-4300-15kg': { source: productUrl, description, details,
    esDescription, esDetails, ukDescription, ukDetails }
};

export const royalCaninEnergy4300Names = [
  [name, ['Royal Canin Sporting Life Trail 4300 15 kg', 'Royal Canin Sporting Life Trail 4300 15 кг']],
  [image.alt, ['Royal Canin Sporting Life Trail 4300 - saco de pienso de 15 kg sobre un fondo gris claro', 'Royal Canin Sporting Life Trail 4300 - мішок сухого корму 15 кг на світло-сірому тлі']],
  ['Для активных собак', ['Para perros activos', 'Для активних собак']]
];
