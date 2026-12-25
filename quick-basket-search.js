import { catalogGroup } from './catalog-taxonomy.js';
import { matchesPet } from './home-catalog.js';
import { canBuy, snapshots } from './variants.js';

export function quickBasketMatches(products, { pet, group, groups, query, search }) {
  const available = products.filter(product => matchesPet(product, pet) &&
    groups.includes(catalogGroup(product)) && snapshots(product).some(canBuy));
  const selected = group ? available.filter(product => catalogGroup(product) === group) : available;
  if (!query.trim()) return { selected, group };
  const lookup = list => search(list, query).filter(hit => hit.variant.available)
    .map(({entry, variant}) => [entry.product, variant.sku]);
  const hits = lookup(selected);
  if (hits.length || !group) return { matches: hits, group };
  const matches = lookup(available.filter(product => catalogGroup(product) !== group));
  const foundGroups = new Set(matches.map(([product]) => catalogGroup(product)));
  return { matches, group: foundGroups.size === 1 ? [...foundGroups][0] : '', outside: matches.length > 0 };
}
