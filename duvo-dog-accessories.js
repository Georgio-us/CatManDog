const yagu = 'https://odoo.grupoyagu.com';
const media = 'https://img.catmandog.es/assets/dog/duvo-accessories-v1';

// Product copy is ready for preview. Purchase, pickup and indexing stay closed
// until the release SKUs, their retail prices and fulfillment are approved.
const lineup = [
  {
    id: 'dog-duvo-inox-non-slip', file: '7563112-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Нержавеющая сталь',
    source: yagu + '/shop/product/duvo-comedero-acero-antideslizante-30029',
    reference: yagu + '/web/image/product.template/30029/image?unique=98b0db4',
    copy: {
      ru: ['Нескользящая стальная миска Duvo+', 'Миска из нержавеющей стали подходит для корма и воды. Широкое основание с резиновым ободком помогает удерживать её на гладком полу.', ['Нержавеющая сталь', 'Резиновый ободок по основанию', 'Для корма и воды']],
      es: ['Comedero antideslizante Duvo+ de acero inoxidable', 'Cuenco de acero inoxidable para comida o agua. La base ancha con borde de goma ayuda a mantenerlo en su sitio sobre suelos lisos.', ['Acero inoxidable', 'Borde de goma en la base', 'Para comida y agua']],
      uk: ['Нековзна сталева миска Duvo+', 'Миска з нержавіючої сталі підходить для корму й води. Широка основа з гумовим обідком допомагає втримувати її на гладкій підлозі.', ['Нержавіюча сталь', 'Гумовий обідок на основі', 'Для корму й води']]
    },
    variants: [
      ['7563120', '240 мл · Ø 16 см'], ['7563111', '470 мл · Ø 19 см'], ['7563112', '710 мл · Ø 21 см'],
      ['7563113', '950 мл · Ø 23 см'], ['7563114', '1 880 мл · Ø 29 см'], ['7563115', '2 840 мл · Ø 31,5 см']
    ],
    defaultCode: '7563111'
  },
  {
    id: 'dog-duvo-inox-flat', file: '7563102-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Нержавеющая сталь',
    source: yagu + '/shop/product/duvo-comedero-acero-plano-30033',
    reference: yagu + '/web/image/product.template/30033/image?unique=f999d59',
    copy: {
      ru: ['Одинарная стальная миска Duvo+', 'Одинарная миска из нержавеющей стали с широким загнутым краем. Её можно использовать отдельно для сухого или влажного корма и воды.', ['Одна миска', 'Нержавеющая сталь', 'Широкий край']],
      es: ['Cuenco individual Duvo+ de acero inoxidable', 'Cuenco individual de acero inoxidable con borde ancho y redondeado. Se puede usar por separado para pienso, comida húmeda o agua.', ['Una pieza', 'Acero inoxidable', 'Borde ancho']],
      uk: ['Окрема сталева миска Duvo+', 'Одинарна миска з нержавіючої сталі з широким заокругленим краєм. Її можна використовувати окремо для сухого чи вологого корму та води.', ['Одна миска', 'Нержавіюча сталь', 'Широкий край']]
    },
    variants: [
      ['7563100', '240 мл · Ø 11,2 см'], ['7563101', '470 мл · Ø 13,5 см'], ['7563102', '710 мл · Ø 16,5 см'],
      ['7563103', '1 890 мл · Ø 21 см'], ['7563104', '2 840 мл · Ø 25 см'], ['7563105', '4 730 мл · Ø 29 см']
    ],
    defaultCode: '7563101'
  },
  {
    id: 'dog-duvo-inox-double', file: '7563142-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Нержавеющая сталь',
    source: yagu + '/shop/product/duvo-soporte-con-comederos-acero-30097',
    reference: yagu + '/web/image/product.template/30097/image?unique=2fa57d8',
    copy: {
      ru: ['Подставка Duvo+ с двумя стальными мисками', 'Две миски из нержавеющей стали стоят рядом на металлической подставке. Миски вынимаются по отдельности, поэтому воду можно менять независимо от корма.', ['Две съёмные миски и подставка', 'Нержавеющая сталь', 'Противоскользящие наконечники']],
      es: ['Soporte Duvo+ con dos cuencos de acero inoxidable', 'Dos cuencos de acero inoxidable juntos en un soporte metálico. Se extraen por separado para cambiar el agua sin mover la comida.', ['Dos cuencos extraíbles y un soporte', 'Acero inoxidable', 'Puntas antideslizantes']],
      uk: ['Підставка Duvo+ з двома сталевими мисками', 'Дві миски з нержавіючої сталі стоять поруч на металевій підставці. Миски виймаються окремо, тому воду можна міняти незалежно від корму.', ['Дві знімні миски та підставка', 'Нержавіюча сталь', 'Нековзні наконечники']]
    },
    variants: [
      ['7563140', '240 мл · Ø 11 см'], ['7563141', '470 мл · Ø 13,5 см'], ['7563142', '710 мл · Ø 16,5 см'], ['7563143', '1 890 мл · Ø 21 см']
    ],
    defaultCode: '7563143'
  },
  {
    id: 'dog-duvo-click-go', file: '7510011-studio-v1.webp',
    category: 'Переноски', optionLabel: 'Размер', tag: 'Складная переноска',
    source: yagu + '/shop/product/oferta-duvo-transportin-plegable-tela-30103',
    reference: yagu + '/web/image/product.template/30103/image?unique=731827e',
    copy: {
      ru: ['Складная переноска Duvo+ Click & Go', 'Мягкая переноска для собак из водостойкого нейлона на металлическом каркасе. Сетчатые панели пропускают воздух, верх и боковые стороны открываются на молнии. При выборе сверяйте габариты переноски и размеры собаки.', ['Нейлон и металлический каркас', 'Сетчатые панели и застёжки-молнии', 'У размеров L и XL нет плечевого ремня']],
      es: ['Transportín plegable Duvo+ Click & Go para perros', 'Transportín blando de nailon resistente al agua con estructura metálica. Los paneles de malla facilitan la ventilación y los accesos superior y laterales tienen cremallera. Compara las medidas del transportín con las de tu perro.', ['Nailon y estructura metálica', 'Paneles de malla y cierres de cremallera', 'Las tallas L y XL no llevan correa de hombro']],
      uk: ['Складана переноска Duvo+ Click & Go для собак', 'М’яка переноска для собак із водостійкого нейлону на металевому каркасі. Сітчасті панелі пропускають повітря, верх і боки відкриваються на блискавці. Перед вибором звірте габарити переноски й розміри собаки.', ['Нейлон і металевий каркас', 'Сітчасті панелі та застібки-блискавки', 'Розміри L і XL без плечового ременя']]
    },
    variants: [
      ['7510009', 'XS · 51 × 33 × 33 см'], ['7510011', 'S · 61 × 41 × 41 см'],
      ['7510012', 'M · 71 × 51 × 51 см'], ['7510013', 'L · 81 × 59 × 59 см'],
      ['7510014', 'XL · 91 × 63 × 63 см', 129.95]
    ],
    defaultCode: '7510014'
  },
  {
    id: 'dog-duvo-stone-happy-dog', file: '5414365330361-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Глазурованная керамика',
    source: 'https://www.duvoplus.com/en/products/feeding-bowl-stone-happy-dog',
    reference: 'https://www.duvoplus.com/sites/default/files/products/5414365330361_product.jpg',
    manufacturerOnly: true,
    copy: {
      ru: ['Керамическая миска Duvo+ Stone Happy Dog', 'Тяжёлая миска из глазурованной керамики антрацитового цвета подходит для сухого и влажного корма, а также для воды. Производитель допускает мытьё в посудомоечной машине.', ['Глазурованная керамика', 'Цвет антрацит', 'Для корма и воды']],
      es: ['Cuenco cerámico Duvo+ Stone Happy Dog', 'Cuenco estable de cerámica esmaltada en color antracita. Sirve para pienso, comida húmeda y agua, y el fabricante indica que se puede lavar en el lavavajillas.', ['Cerámica esmaltada', 'Color antracita', 'Para comida y agua']],
      uk: ['Керамічна миска Duvo+ Stone Happy Dog', 'Важка миска з глазурованої кераміки кольору антрацит підходить для сухого й вологого корму та води. Виробник дозволяє мити її в посудомийній машині.', ['Глазурована кераміка', 'Колір антрацит', 'Для корму й води']]
    },
    variants: [
      ['5414365330361', '300 мл · Ø 10,5 см'], ['5414365330422', '520 мл · Ø 14,5 см'],
      ['5414365330484', '1 000 мл · Ø 18,5 см']
    ],
    defaultCode: '5414365330361'
  }
];

const pending = {
  price: null, priceStatus: 'pending', purchasePrice: null, purchasePriceStatus: 'pending',
  availabilityStatus: 'pending'
};

export const duvoDogAccessories = lineup.map(item => {
  const localized = Object.fromEntries(Object.entries(item.copy).map(([lang, [name, description, details]]) =>
    [lang, { name, description, details }]));
  const image = {
    src: `${media}/${item.file}`, alt: localized.ru.name,
    originalSrc: item.reference, presentation: 'editorial', generated: true
  };
  const shared = {
    ...localized.ru, ...pending, localized, pet: 'dog', brand: 'Duvo+', line: item.manufacturerOnly ? 'Duvo+' : 'Grupo Yagu',
    category: item.category, optionLabel: item.optionLabel, tag: item.tag,
    isReal: true, isNew: true, catalogHidden: true, image,
    productSource: { name: item.manufacturerOnly ? 'Duvo+' : 'Grupo Yagu', url: item.source, kind: 'supplier' },
    imageSource: { name: item.manufacturerOnly ? 'Duvo+' : 'Grupo Yagu', pageUrl: item.source }
  };
  const variants = item.variants.map(([code, label, approvedPrice]) => ({
    ...shared, id: `duvo-dog-${code}`, label, sizes: [label],
    ...(approvedPrice !== undefined ? { price: approvedPrice, priceStatus: 'confirmed' } : {}),
    ...(item.manufacturerOnly ? { ean: code } : { supplier: { name: 'Grupo Yagu', sku: code, url: item.source } })
  }));
  const main = variants.find(variant => variant.id === `duvo-dog-${item.defaultCode}`);
  return {
    ...shared, id: item.id, price: main.price, priceStatus: main.priceStatus,
    ...(main.supplier ? { supplier: main.supplier } : {}),
    sizes: variants.map(variant => variant.label), defaultVariantId: main.id, variants
  };
});

export const duvoDogAccessoryText = Object.fromEntries(['es', 'uk'].map(lang => {
  const productText = duvoDogAccessories.flatMap(product => {
    const source = product.localized.ru;
    const target = product.localized[lang];
    return [
      [source.name, target.name],
      [source.description, target.description],
      ...source.details.map((detail, index) => [detail, target.details[index]])
    ];
  });
  const carrierTag = lang === 'es' ? 'Transportín plegable' : 'Складана переноска';
  return [lang, Object.fromEntries([['Складная переноска', carrierTag], ...productText])];
}));
