// Both renderers use the same columns and reading order on mobile.
export function productLayout(navigation, media, copy) {
  return `<div class="page">${navigation}<div class="detail-grid">${media}<div class="detail-copy">${copy}</div></div></div>`;
}

// Upgrade a direct product entry in place. Navigation from another route
// and subsequent variant changes still use the normal client renderer.
export function enhanceProduct(app, html) {
  const page = app.querySelector(':scope > .page');
  const grid = page?.querySelector(':scope > .detail-grid');
  if (!grid) return false;
  const template = app.ownerDocument.createElement('template');
  template.innerHTML = html;
  const next = template.content.querySelector('.page');
  const nextGrid = next?.querySelector(':scope > .detail-grid');
  const copy = grid.querySelector('.detail-copy');
  const nextCopy = nextGrid?.querySelector('.detail-copy');
  const heading = copy?.querySelector('h1');
  const nextHeading = nextCopy?.querySelector('h1');
  // Do not turn a valid product into a client-side "not found" page.
  if (!heading || !nextHeading) return true;
  const media = grid.firstElementChild;
  const nextMedia = nextGrid.firstElementChild;
  const image = media.querySelector('img');
  const nextImage = nextMedia.querySelector('img');
  if (image && nextImage && image.getAttribute('src') === nextImage.getAttribute('src')) {
    image.alt = nextImage.alt;
    nextImage.replaceWith(image);
  }
  media.replaceWith(nextMedia);
  page.querySelector('.product-navigation')?.replaceWith(next.querySelector('.product-navigation'));
  for (const attr of next.attributes) page.setAttribute(attr.name, attr.value);
  copy.className = nextCopy.className;
  // Retain the localized H1, including its position and accessibility identity.
  for (const node of [...copy.childNodes]) if (node !== heading) node.remove();
  for (const node of [...nextCopy.childNodes]) {
    if (node === nextHeading) break;
    heading.before(node);
  }
  nextHeading.remove();
  copy.append(...nextCopy.childNodes);
  // Server-only reviews are replaced with the interactive review slots.
  while (page.nextSibling) page.nextSibling.remove();
  next.remove();
  app.append(template.content);
  return true;
}
