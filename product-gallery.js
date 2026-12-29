import { skuPhotos } from './sku-photos.js';
export function productGallery(product, imageBlock, escape, language = 'ru') {
  const images = [product.image, ...(product.gallery || []), ...skuPhotos(product.id)]
    .filter(image => image?.src && image.hiddenFromGallery !== true)
    .filter((image,i,all) => all.findIndex(other => other.src === image.src) === i);
  if (images.length < 2) return imageBlock(product.image, 'detail-image');
  const label = { ru:'Фотографии товара',en: "Product photos", es:'Fotos del producto',uk:'Фото товару' }[language] || 'Фотографии товара';
  const caption = image => typeof image.caption === 'object' ? image.caption[language] || image.caption.ru : image.caption || '';
  const alt = image => typeof image.alt === 'object' ? image.alt[language] || image.alt.ru : image.alt || '';
  return `<div class="product-gallery" data-supplier-main="${product.image?.presentation === 'supplier'}" aria-label="${escape(label)}"><div data-gallery-main>${imageBlock(images[0], 'detail-image')}</div><div class="product-gallery-thumbs" role="group" aria-label="${escape(label)}">${images.map((image,index) => `<button type="button" class="product-gallery-thumb ${index === 0 ? 'active' : ''}" data-gallery-index="${index}" data-gallery-src="${escape(image.src)}" data-gallery-alt="${escape(alt(image))}" data-gallery-caption="${escape(caption(image))}" data-gallery-reference="${image.reference || image.src.endsWith('.jpg') ? 'true' : 'false'}" aria-label="${escape(caption(image) || `${label} ${index + 1}`)}" aria-pressed="${index === 0}"><img src="${escape(image.src)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div><p class="product-gallery-caption" data-gallery-caption-display>${escape(caption(images[0]))}</p></div>`;
}
