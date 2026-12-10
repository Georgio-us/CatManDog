import { catFoodPath, foodDeliveryCopy, renderFoodShelves } from './cat-food-storefront.js';
import { storefrontHref } from './storefront-language-routes.js';
import { brandFoodAssortment, renderBrandFoodShelf } from './brand-food-shelf.js';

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
  es: {
    categories: 'Categorías de compra', cat: 'Comida para gatos', litter: 'Arena para gatos',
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
    categories: 'Категории товаров', cat: 'Корм для кошек', litter: 'Наполнители для кошачьих лотков',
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
    categories: 'Категорії товарів', cat: 'Корм для котів', litter: 'Наповнювачі для котячих лотків',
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
  if (dog) return brandFoodAssortment(rows, 'dog');
  const groups = { dry: [], wet: [] };
  const families = new Set();
  for (const row of rows) {
    if (!row.deliveryAvailable || row.category !== 'Корм' || !Object.hasOwn(groups, row.food_type) ||
        families.has(row.product_id)) continue;
    if (!kittenFamilies.has(row.product_id)) continue;
    groups[row.food_type].push(row);
    families.add(row.product_id);
  }
  return groups;
}

function categoryLink(path, label, language) {
  return `<a class="pill" data-no-translate href="${storefrontHref(path, language)}">${label}</a>`;
}

export function homeShoppingLinks(language) {
  const text = copy[language];
  return `<nav class="home-shopping-links catalog-food-links" data-no-translate aria-label="${text.categories}">${[
    [catFoodPath, text.cat], [dogFoodPath, text.dog.heading], [litterPath, text.litter]
  ].map(([path, label]) => categoryLink(path, label, language)).join('')}</nav>`;
}

export function commercialFoodLink(path, language) {
  const text = copy[language];
  if (path === catFoodPath) return categoryLink(kittenFoodPath, text.kitten.heading, language);
  if (['/catalogo', dryDogFoodPath, '/selecciones/perros'].includes(path))
    return categoryLink(dogFoodPath, text.dog.heading, language);
  return '';
}

export function renderCommercialFoodPage(page, language, groups, renderCard) {
  const { path, dog, text } = page;
  const shared = foodDeliveryCopy(language);
  const href = path => storefrontHref(path, language);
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
      ${categoryLink(dog ? dryDogFoodPath : `${path}#cat-food-dry`, dog ? text.allDry : text.dry, language)}
      ${categoryLink(dog ? '/catalogo?pet=dog&group=wet-food' : `${path}#cat-food-wet`, text.wet, language)}
    </nav>
    ${dog ? renderBrandFoodShelf(groups, language, shared.empty, renderCard)
      : renderFoodShelves({ dry: null, wet: null }, { ...text, empty: shared.empty }, language, groups, renderCard)}
  </div>`;
}
