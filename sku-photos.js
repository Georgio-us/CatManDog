// Reviewed secondary views keyed by offer ID, never by product family.
// Add a {src, alt:{es, en, ru, uk}} here once a new SKU image is approved.
const directory = '/media/gift-box-2026-11-28/';
const giftPhoto = name => ({src:directory + name + '-light-v4.webp'});
const photos = new Map([
  ['cmd-gift-box-churu-12', [giftPhoto('churu-house-side-spill')]],
  ['cmd-gift-box-mix', [
    giftPhoto('mixed-house-and-contents'), giftPhoto('mixed-contents-only'), giftPhoto('mixed-house-side-spill')
  ]]
]);

export function skuPhotos(id) {
  return photos.get(id) || [];
}
