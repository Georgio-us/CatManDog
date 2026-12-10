const featuredVariants = {
  cat: [
    'rc-kitten-regular-400g', 'rc-kitten-jelly-85g',
    'leonardo-complete-1800g', 'leonardo-wet-pure-chicken-85g'
  ],
  dog: [
    'rc-labrador-adult-3kg', 'rc-labrador-adult-wet-140g',
    'dog-ownat-classic-complet-031404', 'dog-ownat-wetline-chicken-057019',
    'dog-nutriplus-adult-chicken-4000004', 'dog-nutriplus-wet-lamb-4000202'
  ]
};

const copy = {
  es: { title: 'Selección de alimentos', dry: 'Pienso seco', wet: 'Comida húmeda' },
  ru: { title: 'Подборка кормов', dry: 'Сухой корм', wet: 'Влажный корм' },
  uk: { title: 'Добірка кормів', dry: 'Сухий корм', wet: 'Вологий корм' }
};

const brandKey = row => String(row.brand || '').trim().toLowerCase();

export function brandFoodAssortment(rows, pet) {
  const featured = featuredVariants[pet];
  const eligible = rows.filter(row => row.deliveryAvailable && row.category === 'Корм' &&
    (row.pet === pet || row.pet === 'both') && ['dry', 'wet'].includes(row.food_type));
  eligible.sort((a, b) => (b.display_priority || 0) - (a.display_priority || 0));

  const shelf = [];
  const selected = new Set();
  const remaining = { dry: 12, wet: 12 };
  const take = row => {
    shelf.push(row);
    selected.add(row.product_id);
    remaining[row.food_type]--;
  };

  const byVariant = new Map(eligible.map(row => [row.variant_id, row]));
  for (const id of featured) {
    const row = byVariant.get(id);
    if (row && !selected.has(row.product_id)) take(row);
  }

  const brands = new Map();
  const queued = new Set(selected);
  for (const row of eligible) {
    if (queued.has(row.product_id)) continue;
    const brand = brandKey(row);
    if (!brands.has(brand)) brands.set(brand, { dry: [], wet: [] });
    brands.get(brand)[row.food_type].push(row);
    queued.add(row.product_id);
  }

  const featuredBrands = new Set(shelf.map(brandKey));
  const queues = [...brands].sort(([a], [b]) => Number(featuredBrands.has(a)) - Number(featuredBrands.has(b)));
  for (let round = 0; remaining.dry || remaining.wet; round++) {
    const before = shelf.length;
    for (const [, { dry, wet }] of queues) {
      if (remaining.dry && dry[round]) take(dry[round]);
      if (remaining.wet && wet[round]) take(wet[round]);
    }
    if (shelf.length === before) break;
  }
  return shelf;
}

export function renderBrandFoodShelf(rows, language, empty, renderCard) {
  const text = copy[language];
  const anchored = new Set();
  const cards = rows.map(row => {
    const type = row.food_type;
    const anchor = anchored.has(type) ? '' : `cat-food-${type}`;
    anchored.add(type);
    return renderCard(row, { anchor, format: text[type] });
  }).join('');
  return `<section class="cat-food-shelf" aria-labelledby="cat-food-selection-title">
    <div class="cat-food-shelf-heading"><h2 id="cat-food-selection-title">${text.title}</h2></div>
    ${cards ? `<div class="product-grid">${cards}</div>` : `<p>${empty}</p>`}
  </section>`;
}
