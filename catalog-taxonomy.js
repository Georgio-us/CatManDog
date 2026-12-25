// These trays, scoops and litter mat are supplied under the broad care category.
const trayAccessories = new Set(['cmd-market-014', 'cmd-market-015', 'cmd-market-016', 'cmd-market-023', 'cmd-market-048']);
const dentalSnack = 'tc-2b64c192f5';
export function categoryKey(product) {
  if (product.id === dentalSnack) return 'Лакомства';
  if (trayAccessories.has(product.id) || ['Лотки', 'Лотки и гигиена'].includes(product.category)) return 'Наполнитель';
  return product.category;
}

export function catalogGroup(product) {
  if (trayAccessories.has(product.id)) return 'trays';
  if (product.id === dentalSnack) return 'treats';
  const name = product.name || '';
  switch (product.category) {
    case 'Корм': return product.foodType === 'dry' ? 'dry-food' : product.foodType === 'wet' ? 'wet-food' : 'other-food';
    case 'Лакомства': return 'treats';
    case 'Наполнитель': return /лопатк|лоток|совок/i.test(name) ? 'trays' : 'litter';
    case 'Лотки': return 'trays';
    case 'Лотки и гигиена': return 'trays';
    case 'Игрушки и аксессуары': return 'toys';
    case 'Миски и поилки':
      if (/автокормуш|кормушк|\bfeeder\b/i.test(name)) return 'feeders';
      if (/приготовлени[яе] корма/i.test(name)) return 'food-prep';
      if (/миска|тарелк|\bbowl\b|comedero|sensibowl/i.test(name)) return 'bowls';
      return 'drinkers';
    case 'Переноски': return 'carriers';
    case 'Окна и балконы': return 'windows';
    case 'Уход': return 'care';
    case 'Подарочные наборы': return 'gifts';
    default: return `category:${product.category}`;
  }
}
