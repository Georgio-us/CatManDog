import { preferOfferRows } from './sku-offers.js';
import { catFoodPage, catFoodPath, valenciaCatFoodPath, foodDeliveryCopy, renderFoodShelves } from './cat-food-storefront.js';
import { seoCategories } from './seo-categories.js';
import { storefrontPageCopy } from './storefront-language-copy.js';
import { storefrontHref } from './storefront-language-routes.js';

export const dogFoodPath = '/catalogo/perros/comida';
export const dryDogFoodPath = '/catalogo/perros/pienso-seco';
export const kittenFoodPath = '/catalogo/gatos/comida/royal-canin-kitten';
const litterPath = '/catalogo/gatos/arena';

// Kitten, Kitten Sterilised and Persian Kitten retail diets, excluding veterinary diets.
const kittenFamilies = new Set([
  'rc-kitten-regular', 'rc-kitten', 'rc-persian-kitten', 'rc-kitten-jelly',
  'royalcanin-93e8aeca', 'royalcanin-7f8c2e4e', 'royalcanin-04439e9c'
]);

const copy = {
  en: {
    cat: "Cat food", litter: "Cat litter",
    dog: {
      heading: "Dog food", title: "Buy dog food online in Spain",
      description: "Buy dry food and wet food for dogs. Compare prices and formats with shipping in Spain and delivery in Valencia.",
      intro: "Choose from a selection of dry food and wet food. Open the dry food category to see all products and formats.",
      dry: "Dry food for dogs", wet: "Wet dog food", allDry: "See all dry food",
      local: "Delivery in Valencia"
    },
    kitten: {
      heading: "Royal Canin for kittens", title: "Buy Royal Canin Kitten for kittens in Spain",
      description: "Compare Royal Canin Kitten, Kitten Sterilised and Persian Kitten. Choose dry or wet food with delivery across Spain.",
      intro: "Compare Kitten, Kitten Sterilised for neutered kittens and Persian Kitten. Wet food options include chunks in gravy, chunks in jelly and pâté.",
      dry: "Royal Canin food for kittens", wet: "Royal Canin wet food for kittens"
    }
  },
  es: {
    cat: 'Comida para gatos', litter: 'Arena para gatos',
    dog: {
      heading: 'Comida para perros', title: 'Comprar comida para perros online en España',
      description: 'Compra pienso seco y comida húmeda para perros. Compara precios y formatos con envío en España y entrega en Valencia.',
      intro: 'Elige entre una selección de pienso seco y comida húmeda. Abre la categoría de pienso seco para ver todos los productos y formatos.',
      dry: 'Pienso seco para perros', wet: 'Comida húmeda para perros', allDry: 'Ver todo el pienso seco',
      local: 'Entrega en Valencia'
    },
    kitten: {
      heading: 'Royal Canin para gatitos', title: 'Comprar Royal Canin Kitten para gatitos en España',
      description: 'Compara Royal Canin Kitten, Kitten Sterilised y Persian Kitten. Elige pienso o comida húmeda con envío en España.',
      intro: 'Compara Kitten, Kitten Sterilised para gatitos esterilizados y Persian Kitten. En comida húmeda, elige entre salsa, gelatina y paté según la receta.',
      dry: 'Pienso Royal Canin para gatitos', wet: 'Comida húmeda Royal Canin para gatitos'
    }
  },
  ru: {
    cat: 'Корм для кошек', litter: 'Наполнители для кошачьих лотков',
    dog: {
      heading: 'Корм для собак', title: 'Купить корм для собак с доставкой по Испании',
      description: 'Сухой и влажный корм для собак с доставкой по Испании, включая Валенсию. Сравните цены и фасовки.',
      intro: 'В подборке есть сухой и влажный корм. В категории сухого корма доступны все товары и фасовки.',
      dry: 'Сухой корм для собак', wet: 'Влажный корм для собак', allDry: 'Весь сухой корм',
      local: 'Доставка по Валенсии'
    },
    kitten: {
      heading: 'Royal Canin для котят', title: 'Купить Royal Canin Kitten для котят с доставкой по Испании',
      description: 'Сравните Royal Canin Kitten, Kitten Sterilised и Persian Kitten. Сухой и влажный корм для котят с доставкой по Испании.',
      intro: 'Сравните Kitten, Kitten Sterilised для стерилизованных котят и Persian Kitten. Среди влажных рационов есть корм в соусе, в желе и паштет.',
      dry: 'Сухой корм Royal Canin для котят', wet: 'Влажный корм Royal Canin для котят'
    }
  },
  uk: {
    cat: 'Корм для котів', litter: 'Наповнювачі для котячих лотків',
    dog: {
      heading: 'Корм для собак', title: 'Купити корм для собак із доставкою по Іспанії',
      description: 'Сухий і вологий корм для собак із доставкою по Іспанії, зокрема у Валенсії. Порівняйте ціни й фасування.',
      intro: 'У добірці є сухий і вологий корм. У категорії сухого корму доступні всі товари й фасування.',
      dry: 'Сухий корм для собак', wet: 'Вологий корм для собак', allDry: 'Увесь сухий корм',
      local: 'Доставка у Валенсії'
    },
    kitten: {
      heading: 'Royal Canin для кошенят', title: 'Купити Royal Canin Kitten для кошенят із доставкою по Іспанії',
      description: 'Порівняйте Royal Canin Kitten, Kitten Sterilised і Persian Kitten. Сухий і вологий корм для кошенят із доставкою по Іспанії.',
      intro: 'Порівняйте Kitten, Kitten Sterilised для стерилізованих кошенят і Persian Kitten. Серед вологих раціонів є корм у соусі, у желе й паштет.',
      dry: 'Сухий корм Royal Canin для кошенят', wet: 'Вологий корм Royal Canin для кошенят'
    }
  }
};

export function commercialFoodPage(path, language) {
  if (path !== dogFoodPath && path !== kittenFoodPath) return null;
  const dog = path === dogFoodPath;
  const text = copy[language][dog ? 'dog' : 'kitten'];
  return { path, dog, text, title: `${text.title} | CatManDog`, description: text.description };
}

export function commercialFoodAssortment(rows, dog) {
  const groups = { dry: [], wet: [] };
  const families = new Set();
  for (const row of preferOfferRows(rows)) {
    if (!row.deliveryAvailable || row.category !== 'Корм' || !Object.hasOwn(groups, row.food_type) ||
        families.has(row.product_id)) continue;
    if (dog ? !['dog', 'both'].includes(row.pet) : !kittenFamilies.has(row.product_id)) continue;
    groups[row.food_type].push(row);
    families.add(row.product_id);
  }
  if (dog) {
    groups.dry.sort((a, b) => (b.display_priority || 0) - (a.display_priority || 0));
    groups.dry = groups.dry.slice(0, 12);
  }
  return groups;
}

function categoryLink(path, label, language) {
  return `<a class="pill" data-no-translate href="${storefrontHref(path, language)}">${label}</a>`;
}

export function footerShoppingLinks(language) {
  const text = copy[language];
  return [
    [catFoodPath, text.cat], [dogFoodPath, text.dog.heading], [litterPath, text.litter],
    [kittenFoodPath, text.kitten.heading],
    ...seoCategories.filter(({ path, indexable }) => indexable && path !== litterPath)
      .map(({ path, title }) => [path, storefrontPageCopy(path, language)?.[0] || title]),
    [valenciaCatFoodPath, catFoodPage(valenciaCatFoodPath, language).text.toLocal]
  ].map(([path, label]) => `<a data-no-translate href="${storefrontHref(path, language)}">${label}</a>`).join('');
}

export function renderCommercialFoodPage(page, language, groups, renderCard) {
  const { path, dog, text } = page;
  const shared = foodDeliveryCopy(language);
  const href = path => storefrontHref(path, language);
  const categoryPaths = { dry: dog ? dryDogFoodPath : null, wet: null };
  return `<div class="page cat-food-storefront">
    <div class="breadcrumbs"><a href="${href('/')}">${shared.home}</a><span>/</span><a href="${href('/catalogo')}">${shared.catalog}</a><span>/</span>${dog ? '' : `<a href="${href(catFoodPath)}">${copy[language].cat}</a><span>/</span>`}<span aria-current="page">${text.heading}</span></div>
    <header class="cat-food-intro">
      <h1 class="page-title">${text.heading}</h1>
      <p class="lead">${text.intro}</p>
      <p class="cat-food-shipping">${shared.shipping}</p>
      ${dog ? `<p class="cat-food-timing">${text.local} - ${shared.timing}</p><p class="cat-food-shipping">${shared.localShipping}</p>` : ''}
      <a class="text-link" href="${href('/#/info/delivery')}">${shared.details}</a>
    </header>
    <nav class="catalog-food-links" aria-label="${text.heading}">
      ${categoryLink(`${path}#cat-food-dry`, text.dry, language)}
      ${categoryLink(`${path}#cat-food-wet`, text.wet, language)}
    </nav>
    ${renderFoodShelves(categoryPaths, { ...text, empty: shared.empty }, language, groups, renderCard)}
  </div>`;
}
