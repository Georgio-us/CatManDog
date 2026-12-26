const yagu = 'https://odoo.grupoyagu.com';
const media = 'https://img.catmandog.es/assets/dog/duvo-accessories-v1';

// The owner approved these exact retail prices on 2026-12-10.
export const duvoDogBowlRetailPrices = Object.freeze({
  '7563101': 3.99,
  '7563102': 4.49,
  '7563103': 5.49,
  '7563143': 13.99
});
export const duvoDogBowlSupplierCheckedAt = '2026-12-10';

// Classic GTINs come from Duvo+; the Dinner Set GTIN is tied to exact Yagu code 7563143.
const verifiedBowlEans = {
  '7563101': '5414365459178',
  '7563102': '5414365459192',
  '7563103': '5414365459215',
  '7563143': '5414365459482'
};

const lineup = [
  {
    id: 'dog-duvo-inox-non-slip', file: '7563112-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Нержавеющая сталь',
    source: yagu + '/shop/product/duvo-comedero-acero-antideslizante-30029',
    reference: yagu + '/web/image/product.template/30029/image?unique=98b0db4',
    copy: {
      ru: ['Нескользящая стальная миска Duvo+', 'Миска из нержавеющей стали подходит для корма и воды. Широкое основание с резиновым ободком помогает удерживать её на гладком полу.', ['Нержавеющая сталь', 'Резиновый ободок по основанию', 'Для корма и воды']],
      en: ["Duvo+ stainless steel non-slip feeder", "Stainless steel bowl for food or water. The broad base with rubber edge helps keep it in place on smooth floors.", ["Stainless steel", "Rubber border at the base", "For food and water"]],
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
      en: ["Single bowl Duvo+ stainless steel", "Individual stainless steel bowl with wide and rounded edge. Can be used separately for food, wet food or water.", ["One piece", "Stainless steel", "Wide border"]],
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
      ru: ['Подставка Duvo+ с двумя стальными мисками', 'Две миски из нержавеющей стали по 1 890 мл стоят рядом на металлической подставке. Миски вынимаются по отдельности, поэтому воду можно менять независимо от корма.', ['Две съёмные миски и подставка', 'Нержавеющая сталь', 'Противоскользящие наконечники']],
      en: ["Duvo+ holder with two stainless steel bowls", "Two 1 890 ml stainless steel bowls each on a metal stand. They are extracted separately to change the water without moving the food.", ["Two removable bowls and a stand", "Stainless steel", "Non-slip tips"]],
      es: ['Soporte Duvo+ con dos cuencos de acero inoxidable', 'Dos cuencos de acero inoxidable de 1 890 ml cada uno en un soporte metálico. Se extraen por separado para cambiar el agua sin mover la comida.', ['Dos cuencos extraíbles y un soporte', 'Acero inoxidable', 'Puntas antideslizantes']],
      uk: ['Підставка Duvo+ з двома сталевими мисками', 'Дві миски з нержавіючої сталі по 1 890 мл стоять поруч на металевій підставці. Миски виймаються окремо, тому воду можна міняти незалежно від корму.', ['Дві знімні миски та підставка', 'Нержавіюча сталь', 'Нековзні наконечники']]
    },
    variants: [
      ['7563140', '240 мл · Ø 11 см'], ['7563141', '470 мл · Ø 13,5 см'], ['7563142', '710 мл · Ø 16,5 см'], ['7563143', '2 × 1 890 мл · Ø 21 см']
    ],
    defaultCode: '7563143'
  },
  {
    id: 'dog-duvo-stone-happy-dog', file: '5414365330361-studio-v1.webp',
    category: 'Миски и поилки', optionLabel: 'Объём', tag: 'Глазурованная керамика',
    source: 'https://www.duvoplus.com/en/products/feeding-bowl-stone-happy-dog',
    reference: 'https://www.duvoplus.com/sites/default/files/products/5414365330361_product.jpg',
    manufacturerOnly: true,
    copy: {
      ru: ['Керамическая миска Duvo+ Stone Happy Dog', 'Тяжёлая миска из глазурованной керамики антрацитового цвета подходит для сухого и влажного корма, а также для воды. Производитель допускает мытьё в посудомоечной машине.', ['Глазурованная керамика', 'Цвет антрацит', 'Для корма и воды']],
      en: ["Duvo+ Stone Happy Dog ceramic bowl", "Stable ceramic bowl enamelled in anthracite color. It serves for food, wet food and water, and the manufacturer indicates that it can be washed in the dishwasher.", ["Glazed ceramics", "Attractive colour", "For food and water"]],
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
  const released = item.variants.filter(([code]) => Object.hasOwn(duvoDogBowlRetailPrices, code));
  const variants = (released.length ? released : item.variants).map(([code, label]) => {
    const price = duvoDogBowlRetailPrices[code];
    return {
      ...shared, id: `duvo-dog-${code}`, label, sizes: [label],
      ...(item.manufacturerOnly ? { ean: code } : { supplierCode: code,
        supplier: { name: 'Grupo Yagu', sku: code, url: item.source } }),
      ...(price === undefined ? {} : {
        ean: verifiedBowlEans[code], price, priceStatus: 'confirmed', availabilityStatus: 'source_on_demand',
        saleStatus: 'available', catalogHidden: false,
        productSource: { ...shared.productSource, checkedAt: duvoDogBowlSupplierCheckedAt }
      })
    };
  });
  const main = variants.find(variant => variant.id === `duvo-dog-${item.defaultCode}`);
  return {
    ...main, id: item.id,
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
  return [lang, Object.fromEntries(productText)];
}));
