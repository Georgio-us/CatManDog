// Keep the focused search input, first image and headline while the catalog loads.
export function activateHome(root, html) {
  const hero = root.querySelector('[data-home-initial]');
  if (!hero) return false;
  const template = root.ownerDocument.createElement('template');
  template.innerHTML = html;
  const next = template.content.querySelector('.hero');
  const input = hero.querySelector('#hero-search');
  const enhanced = next?.querySelector('#hero-search');
  if (!input || !enhanced) return false;
  const form = input.form;
  for (const attr of enhanced.attributes) input.setAttribute(attr.name, attr.value);
  form.dataset.searchForm = 'hero';
  form.append(next.querySelector('.search-suggestions'));
  hero.querySelector('.hero-catalog-cta').setAttribute('href', '#home-catalog');
  hero.removeAttribute('data-home-initial');
  next.remove();
  root.append(template.content);
  return true;
}

function productIds(grid) {
  return [...grid.querySelectorAll('.product-card a[data-product-id]')].map(a => a.dataset.productId);
}

// Preserve filters, tabs and scroll targets when both renderers produced the
// same shelves. Never put the controls for one family on another card.
export function activateListing(root, html) {
  const page = root.querySelector(':scope > .page');
  if (!page) return false;
  const template = root.ownerDocument.createElement('template');
  template.innerHTML = html;
  const next = template.content.querySelector('.page');
  if (!next) return false;
  const layout = page.querySelector('.catalog-layout');
  const nextLayout = next.querySelector('.catalog-layout');
  if (layout && nextLayout) {
    page.classList.add('catalog-page');
    const toolbar = page.querySelector('.catalog-toolbar');
    const controls = next.querySelector('.catalog-toolbar');
    if (toolbar?.querySelector('#catalog-search')) {
      toolbar.querySelector('#sort').disabled = false;
      const toggle = controls.querySelector('[data-toggle-filters]');
      if (toggle && !toolbar.querySelector('[data-toggle-filters]')) toolbar.append(toggle);
      const tabs = toolbar.querySelector('.pet-tabs');
      if (tabs) tabs.replaceWith(controls.querySelector('.pet-tabs'));
    } else if (toolbar) toolbar.replaceWith(controls);
    else layout.before(controls);
    layout.replaceWith(nextLayout);
    page.removeAttribute('data-catalog-initial');
    return true;
  }
  const cards = [...page.querySelectorAll('.product-card')];
  const replacements = [...next.querySelectorAll('.product-card')];
  if (cards.length && cards.length === replacements.length &&
      JSON.stringify(productIds(page)) === JSON.stringify(productIds(next))) {
    cards.forEach((card, index) => card.replaceWith(replacements[index]));
    return true;
  }
  // Stock can change between the HTML and the API response. Refresh whole
  // shelves in that case, keeping the visible introduction and navigation.
  const heading = page.querySelector('h1');
  const nextHeading = next.querySelector('h1');
  if (!heading || !nextHeading || heading.textContent !== nextHeading.textContent) return false;
  const intro = heading.closest('header') || heading;
  const nextIntro = nextHeading.closest('header') || nextHeading;
  if (intro.parentNode !== page || nextIntro.parentNode !== next) return false;
  while (intro.nextSibling) intro.nextSibling.remove();
  while (nextIntro.nextSibling) page.append(nextIntro.nextSibling);
  return true;
}
