// Only use a packshot with evidence for the formula and net weight of the SKU.
const initialPackImages = new Map([
  ["rc-kitten-regular-10000g", ["rc-kitten-regular", null]],
  ["rc-labrador-adult-wet-140g", ["rc-labrador-adult-wet-140g", null]],
  ["rc-persian-10000g", ["rc-persian", null]],
  ["rc-sterilised-10000g", ["rc-sterilised", null]],
  ["rc-sterilised-400g", ["rc-sterilised", null]],
  ["rc-sterilised-senior-3500g", ["rc-sterilised-senior", null]],
  ["royalcanin-11fd4a79-85g", ["royalcanin-11fd4a79", null]],
  ["royalcanin-6542b0c4-85g", ["royalcanin-6542b0c4", null]],
  ["royalcanin-676d439a-85g", ["royalcanin-676d439a", null]],
  ["royalcanin-aad6d1bc-85g", ["royalcanin-aad6d1bc", null]],
  ["royalcanin-d861a238-85g", ["royalcanin-d861a238", null]]
]);

const officialPackImages = new Map([
  ["rc-kitten-jelly-85g", ["rc-kitten-jelly", null]],
  ["rc-kitten-regular-4000g", ["rc-kitten-regular", null]],
  ["rc-wet-85g", ["rc-wet", null]],
  ["royalcanin-04439e9c-85g", ["royalcanin-04439e9c", null]],
  ["royalcanin-0a55a9ec-85g", ["royalcanin-0a55a9ec", null]],
  ["royalcanin-0eae4742-85g", ["royalcanin-0eae4742", null]],
  ["royalcanin-1a4d5753-85g", ["royalcanin-1a4d5753", null]],
  ["royalcanin-1fdaaee6-85g", ["royalcanin-1fdaaee6", null]],
  ["royalcanin-475d5e2b-85g", ["royalcanin-475d5e2b", null]],
  ["royalcanin-5536b29b-195g", ["royalcanin-5536b29b", null]],
  ["royalcanin-5c2e58b7-85g", ["royalcanin-5c2e58b7", null]],
  ["royalcanin-5dbd7826-85g", ["royalcanin-5dbd7826", null]],
  ["royalcanin-6168e429-85g", ["royalcanin-6168e429", null]],
  ["royalcanin-659556dc-85g", ["royalcanin-659556dc", null]],
  ["royalcanin-77b93f1a-85g", ["royalcanin-77b93f1a", null]],
  ["royalcanin-78dac31b-85g", ["royalcanin-78dac31b", null]],
  ["royalcanin-7f8c2e4e-85g", ["royalcanin-7f8c2e4e", null]],
  ["royalcanin-8ae2a1d3-85g", ["royalcanin-8ae2a1d3", null]],
  ["royalcanin-8d039848-85g", ["royalcanin-8d039848", null]],
  ["royalcanin-8ffe447c-85g", ["royalcanin-8ffe447c", null]],
  ["royalcanin-92ee61fb-85g", ["royalcanin-92ee61fb", null]],
  ["royalcanin-93e8aeca-85g", ["royalcanin-93e8aeca", null]],
  ["royalcanin-955edaaa-85g", ["royalcanin-955edaaa", null]],
  ["royalcanin-96e21d56-85g", ["royalcanin-96e21d56", null]],
  ["royalcanin-97849099-85g", ["royalcanin-97849099", null]],
  ["royalcanin-99cd69dd-85g", ["royalcanin-99cd69dd", null]],
  ["royalcanin-9f8011d7-85g", ["royalcanin-9f8011d7", null]],
  ["royalcanin-a510d4e9-85g", ["royalcanin-a510d4e9", null]],
  ["royalcanin-a78036ba-85g", ["royalcanin-a78036ba", null]],
  ["royalcanin-a85257e1-85g", ["royalcanin-a85257e1", null]],
  ["royalcanin-b298cb91-85g", ["royalcanin-b298cb91", null]],
  ["royalcanin-b348c5c6-85g", ["royalcanin-b348c5c6", null]],
  ["royalcanin-b96b1ee0-85g", ["royalcanin-b96b1ee0", null]],
  ["royalcanin-c1fbc2a8-85g", ["royalcanin-c1fbc2a8", null]],
  ["royalcanin-c23304f8-85g", ["royalcanin-c23304f8", null]],
  ["royalcanin-ce70b2a8-85g", ["royalcanin-ce70b2a8", null]],
  ["royalcanin-d3493c23-85g", ["royalcanin-d3493c23", null]],
  ["royalcanin-da9b039e-85g", ["royalcanin-da9b039e", null]],
  ["royalcanin-db40d730-85g", ["royalcanin-db40d730", null]],
  ["royalcanin-dce3f76e-195g", ["royalcanin-dce3f76e", null]],
  ["royalcanin-e29af258-85g", ["royalcanin-e29af258", null]],
  ["royalcanin-e34b38d7-85g", ["royalcanin-e34b38d7", null]],
  ["royalcanin-f055ffce-85g", ["royalcanin-f055ffce", null]],
  ["royalcanin-f2600773-85g", ["royalcanin-f2600773", null]]
]);

const exactSourcePackImages = new Map([
  ["dog-rc-mini-digestive-2447001", ["dog-rc-mini-digestive", null]],
  ["dog-rc-mini-puppy-3000202", ["dog-rc-mini-puppy", null]],
  ["rc-british-10000g", ["rc-british", null]],
  ["rc-digestive-400g", ["rc-digestive", null]],
  ["rc-fit-2000g", ["rc-fit", null]],
  ["rc-hairball-4000g", ["rc-hairball", null]],
  ["rc-hairball-400g", ["rc-hairball", null]],
  ["rc-indoor-4000g", ["rc-indoor", null]],
  ["rc-indoor-400g", ["rc-indoor", null]],
  ["rc-kitten-regular-2000g", ["rc-kitten-regular", null]],
  ["rc-kitten-regular-400g", ["rc-kitten-regular", null]],
  ["rc-labrador-adult-12kg", ["rc-labrador-adult-12kg", null]],
  ["rc-labrador-adult-3kg", ["rc-labrador-adult-3kg", null]],
  ["rc-labrador-puppy-12kg", ["rc-labrador-puppy-12kg", null]],
  ["rc-labrador-puppy-3kg", ["rc-labrador-puppy-3kg", null]],
  ["rc-labrador-sterilised-12kg", ["rc-labrador-sterilised-12kg", null]],
  ["rc-persian-2000g", ["rc-persian", null]],
  ["rc-persian-4000g", ["rc-persian", null]],
  ["rc-persian-400g", ["rc-persian", null]],
  ["rc-sensible-2000g", ["rc-sensible", null]],
  ["rc-sensible-400g", ["rc-sensible", null]],
  ["rc-sphynx-adult-2kg", ["rc-sphynx-adult", null]],
  ["rc-sterilised-2000g", ["rc-sterilised", null]],
  ["rc-sterilised-4000g", ["rc-sterilised", null]],
  ["rc-sterilised-senior-10000g", ["rc-sterilised-senior", null]],
  ["rc-sterilised-senior-400g", ["rc-sterilised-senior", null]],
  ["rc-urinary-10000g", ["rc-urinary", null]],
  ["rc-urinary-2000g", ["rc-urinary", null]],
  ["royal-canin-chihuahua-adult-3kg", ["royal-canin-chihuahua-adult", null]],
  ["royalcanin-3e9915b4-195g", ["royalcanin-3e9915b4", null]],
  ["royalcanin-47767475-85g", ["royalcanin-47767475", null]],
  ["royalcanin-7661a067-85g", ["royalcanin-7661a067", null]],
  ["royalcanin-86568be1-85g", ["royalcanin-86568be1", null]]
]);

const remainingVerifiedPackImages = new Map([
  ["dog-rc-mini-adult-R462987", ["dog-rc-mini-adult", null]],
  ["dog-rc-mini-adult-R462991", ["dog-rc-mini-adult", null]],
  ["dog-rc-mini-puppy-3000403", ["dog-rc-mini-puppy", null]],
  ["rc-british-2000g", ["rc-british", null]],
  ["rc-british-4000g", ["rc-british", null]],
  ["rc-digestive-2000g", ["rc-digestive", null]],
  ["rc-digestive-4000g", ["rc-digestive", null]],
  ["rc-fit-10000g", ["rc-fit", null]],
  ["rc-fit-4000g", ["rc-fit", null]],
  ["rc-fit-400g", ["rc-fit", null]],
  ["rc-hairball-2000g", ["rc-hairball", null]],
  ["rc-indoor-10000g", ["rc-indoor", null]],
  ["rc-indoor-2000g", ["rc-indoor", null]],
  ["rc-kitten-2000g", ["rc-kitten", null]],
  ["rc-kitten-3500g", ["rc-kitten", null]],
  ["rc-kitten-400g", ["rc-kitten", null]],
  ["rc-light-1500g", ["rc-light", null]],
  ["rc-light-3000g", ["rc-light", null]],
  ["rc-maine-coon-10000g", ["rc-maine-coon", null]],
  ["rc-maine-coon-2000g", ["rc-maine-coon", null]],
  ["rc-maine-coon-400g", ["rc-maine-coon", null]],
  ["rc-mother-babycat-2000g", ["rc-mother-babycat", null]],
  ["rc-mother-babycat-4000g", ["rc-mother-babycat", null]],
  ["rc-mother-babycat-400g", ["rc-mother-babycat", null]],
  ["rc-sensible-4000g", ["rc-sensible", null]],
  ["rc-urinary-4000g", ["rc-urinary", null]],
  ["rc-urinary-400g", ["rc-urinary", null]],
  ["royal-canin-gastrointestinal-kitten-dry-2kg", ["royal-canin-gastrointestinal-kitten-dry", null]]
]);

const labradorAdult5PackImages = new Map([
  ["rc-labrador-adult5-12kg", ["rc-labrador-adult5-12kg", null]]
]);

const packImageBase = 'https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial';

export const royalCaninOriginalPackImageUrl = sku => `${packImageBase}/${sku}-studio-v1.webp`;

const reviewedPackImages = (productId, weights) => new Map(weights.map(weight => {
  const sku = `${productId}-${weight}`;
  return [sku, [productId, royalCaninOriginalPackImageUrl(sku), `${packImageBase}/${sku}-studio-photo-v2.webp`]];
}));

const reviewedSterilisedPackImages = reviewedPackImages('rc-sterilised', ['400g', '2000g', '4000g']);
const reviewedKittenPackImages = reviewedPackImages('rc-kitten-regular', ['400g', '2000g', '4000g']);
const reviewedMotherBabycatPackImages = reviewedPackImages('rc-mother-babycat', ['400g', '2000g', '4000g']);

const generatedPackImageUrl = sku => `${packImageBase}/${sku}-studio-imagegen-v3.webp`;

const generatedPackImages = reviewed => new Map([...reviewed].map(
  ([sku, [productId, , previousImage]]) => [sku, [productId, previousImage, generatedPackImageUrl(sku)]]
));

const generatedFromOriginal = (productId, weights) => new Map(weights.map(weight => {
  const sku = `${productId}-${weight}`;
  return [sku, [productId, royalCaninOriginalPackImageUrl(sku), generatedPackImageUrl(sku)]];
}));

const generatedSterilisedPackImages = generatedPackImages(reviewedSterilisedPackImages);
const generatedKittenPackImages = generatedPackImages(reviewedKittenPackImages);
const generatedMotherBabycatPackImages = generatedPackImages(reviewedMotherBabycatPackImages);

const generatedDogPackImages = new Map([
  ['royal-canin-chihuahua-adult-3kg', 'royal-canin-chihuahua-adult'],
  ['rc-labrador-adult-3kg', 'rc-labrador-adult-3kg'],
  ['rc-labrador-adult-12kg', 'rc-labrador-adult-12kg'],
  ['rc-labrador-adult5-12kg', 'rc-labrador-adult5-12kg'],
  ['rc-labrador-adult-wet-140g', 'rc-labrador-adult-wet-140g'],
  ['rc-labrador-puppy-3kg', 'rc-labrador-puppy-3kg'],
  ['rc-labrador-puppy-12kg', 'rc-labrador-puppy-12kg'],
  ['rc-labrador-sterilised-12kg', 'rc-labrador-sterilised-12kg']
].map(([sku, productId]) => [sku, [productId, royalCaninOriginalPackImageUrl(sku), generatedPackImageUrl(sku)]]));

const generatedDogSizePackImages = new Map([
  ['dog-rc-maxi-adult-R463060', 'dog-rc-maxi-adult', false],
  ['dog-rc-maxi-adult-R463056', 'dog-rc-maxi-adult', false],
  ['dog-rc-medium-adult-R463039', 'dog-rc-medium-adult', false],
  ['dog-rc-medium-adult-R463035', 'dog-rc-medium-adult', false],
  ['dog-rc-mini-adult-R462987', 'dog-rc-mini-adult', true],
  ['dog-rc-mini-adult-R462991', 'dog-rc-mini-adult', true],
  ['dog-rc-mini-digestive-2447001', 'dog-rc-mini-digestive', true],
  ['dog-rc-mini-digestive-2447401', 'dog-rc-mini-digestive', false],
  ['dog-rc-mini-puppy-3000202', 'dog-rc-mini-puppy', true],
  ['dog-rc-mini-puppy-3000403', 'dog-rc-mini-puppy', true]
].map(([sku, productId, hasOriginalPackImage]) => [
  sku,
  [productId, hasOriginalPackImage ? royalCaninOriginalPackImageUrl(sku) : null, generatedPackImageUrl(sku)]
]));

const correctedTenKgPackImages = new Map([
  'rc-fit',
  'rc-kitten-regular',
  'rc-mother-babycat',
  'rc-persian',
  'rc-sterilised'
].map(productId => {
  const sku = `${productId}-10000g`;
  return [sku, [productId, generatedPackImageUrl(sku), `${packImageBase}/${sku}-studio-imagegen-v4.webp`]];
}));

const reframedTenKgPackImages = new Map([
  ['dog-rc-maxi-adult-R463060', 'dog-rc-maxi-adult'],
  ['dog-rc-medium-adult-R463039', 'dog-rc-medium-adult'],
  ['rc-indoor-10000g', 'rc-indoor']
].map(([sku, productId]) => [
  sku, [productId, generatedPackImageUrl(sku), `${packImageBase}/${sku}-studio-imagegen-v4.webp`]
]));

export const royalCaninPackImageBatches = [
  ['royal_canin_verified_pack_images_2026_11_28', initialPackImages],
  ['royal_canin_official_pack_images_2026_11_28', officialPackImages],
  ['royal_canin_exact_source_pack_images_2026_11_28', exactSourcePackImages],
  ['royal_canin_remaining_verified_pack_images_2026_11_28', remainingVerifiedPackImages],
  ['royal_canin_labrador_adult5_pack_image_2026_11_28', labradorAdult5PackImages],
  ['royal_canin_sterilised_photo_review_2026_11_28', reviewedSterilisedPackImages],
  ['royal_canin_kitten_photo_review_2026_11_28', reviewedKittenPackImages],
  ['royal_canin_mother_babycat_photo_review_2026_11_28', reviewedMotherBabycatPackImages],
  ['royal_canin_sterilised_generated_studio_2026_11_28', generatedSterilisedPackImages],
  ['royal_canin_kitten_generated_studio_2026_11_28', generatedKittenPackImages],
  ['royal_canin_mother_babycat_generated_studio_2026_11_28', generatedMotherBabycatPackImages],
  ['royal_canin_kitten_sterilised_generated_studio_2026_11_28', generatedFromOriginal('rc-kitten', ['400g', '2000g', '3500g'])],
  ['royal_canin_persian_generated_studio_2026_11_28', generatedFromOriginal('rc-persian', ['400g', '2000g', '4000g'])],
  ['royal_canin_kitten_10kg_generated_studio_2026_11_28', generatedFromOriginal('rc-kitten-regular', ['10000g'])],
  ['royal_canin_chihuahua_labrador_generated_studio_2026_11_28', generatedDogPackImages],
  ['royal_canin_dog_sizes_generated_studio_2026_11_28', generatedDogSizePackImages],
  ['royal_canin_fit_generated_studio_2026_11_28', generatedFromOriginal('rc-fit', ['400g', '2000g', '4000g', '10000g'])],
  ['royal_canin_indoor_generated_studio_2026_11_28', generatedFromOriginal('rc-indoor', ['400g', '2000g', '4000g', '10000g'])],
  ['royal_canin_cat_10kg_generated_studio_2026_11_28', new Map([
    ...generatedFromOriginal('rc-persian', ['10000g']),
    ...generatedFromOriginal('rc-sterilised', ['10000g']),
    ['rc-mother-babycat-10000g', ['rc-mother-babycat', null, generatedPackImageUrl('rc-mother-babycat-10000g')]]
  ])],
  ['royal_canin_hairball_generated_studio_2026_11_28', generatedFromOriginal('rc-hairball', ['400g', '2000g', '4000g'])],
  ['royal_canin_sensible_generated_studio_2026_11_28', generatedFromOriginal('rc-sensible', ['400g', '2000g', '4000g'])],
  ['royal_canin_10kg_proportions_2026_11_28', correctedTenKgPackImages],
  ['royal_canin_10kg_framing_2026_11_28', reframedTenKgPackImages],
  ['royal_canin_breed_adult_generated_studio_2026_11_28', new Map([
    ...generatedFromOriginal('rc-british', ['2000g', '4000g', '10000g']),
    ...generatedFromOriginal('rc-maine-coon', ['400g', '2000g', '10000g']),
    ['rc-british-400g', ['rc-british', null, generatedPackImageUrl('rc-british-400g')]],
    ['rc-maine-coon-4000g', ['rc-maine-coon', null, generatedPackImageUrl('rc-maine-coon-4000g')]]
  ])],
  ['royal_canin_care_dry_generated_studio_2026_11_28', new Map([
    ...generatedFromOriginal('rc-digestive', ['400g', '2000g', '4000g']),
    ...generatedFromOriginal('rc-sterilised-senior', ['400g', '3500g', '10000g']),
    ...generatedFromOriginal('rc-urinary', ['400g', '2000g', '4000g', '10000g']),
    ['rc-digestive-10000g', ['rc-digestive', null, generatedPackImageUrl('rc-digestive-10000g')]],
    ['rc-sterilised-senior-1500g', ['rc-sterilised-senior', null, generatedPackImageUrl('rc-sterilised-senior-1500g')]]
  ])],
  ['royal_canin_remaining_dry_generated_studio_2026_11_28', new Map([
    ...generatedFromOriginal('rc-light', ['1500g', '3000g']),
    ...generatedFromOriginal('rc-sphynx-adult', ['2kg']),
    ...generatedFromOriginal('royal-canin-gastrointestinal-kitten-dry', ['2kg']),
    ...[
      ['rc-light-8000g', 'rc-light', null],
      ['rc-hairball-10000g', 'rc-hairball', null],
      ['rc-sensible-10000g', 'rc-sensible', null],
      ['rc-persian-kitten-400g', 'rc-persian-kitten', 'https://img.catmandog.es/assets/food/editorial/rc-persian-kitten-400g-studio-v1.webp'],
      ['rc-persian-kitten-2kg', 'rc-persian-kitten', null],
      ['rc-persian-kitten-4kg', 'rc-persian-kitten', 'https://img.catmandog.es/assets/food/editorial/rc-persian-kitten-4kg-studio-v1.webp']
    ].map(([sku, productId, previousImage]) => [sku, [productId, previousImage, generatedPackImageUrl(sku)]])
  ])],
  ['royal_canin_hairball_sensible_4kg_framing_2026_11_28', new Map([
    'rc-hairball', 'rc-sensible'
  ].map(productId => {
    const sku = `${productId}-4000g`;
    return [sku, [productId, generatedPackImageUrl(sku), `${packImageBase}/${sku}-studio-imagegen-v4.webp`]];
  }))],
  ['royal_canin_wet_lids_generated_studio_2026_11_28', new Map([
    ...generatedFromOriginal('royalcanin-e34b38d7', ['85g']),
    ...generatedFromOriginal('royalcanin-0eae4742', ['85g']),
    ...generatedFromOriginal('royalcanin-5536b29b', ['195g'])
  ])],
  ['royal_canin_labrador_adult_12kg_design_2026_12_19', new Map([
    ['rc-labrador-adult-12kg', ['rc-labrador-adult-12kg', generatedPackImageUrl('rc-labrador-adult-12kg'),
      `${packImageBase}/rc-labrador-adult-12kg-studio-imagegen-v4.webp`]]
  ])]
];
export const royalCaninPackImages = new Map(royalCaninPackImageBatches.flatMap(([, images]) => [...images]));

export const royalCaninPackImageUrl = sku =>
  royalCaninPackImages.get(sku)?.[2] ?? royalCaninOriginalPackImageUrl(sku);
