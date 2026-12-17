import test from 'node:test';
import assert from 'node:assert/strict';
import { editorialFingerprint, seoVerdict, seoWorkScope, seoExitCode } from '../scripts/seo-verdict.mjs';
import { catalogEditorialContent } from '../catalog-editorial-content.js';
import { readFileSync } from 'node:fs';

const product = { id: 'sku-1', path: '/producto/sku-1', indexable: true };
const copy = { source: 'https://maker.example/item', description: 'Проверенный товар для кошек',
  details: ['Вес', 'Состав', 'Фасовка'], esDescription: 'Producto verificado para gatos',
  esDetails: ['Peso', 'Composición', 'Formato'], ukDescription: 'Перевірений товар для котів',
  ukDetails: ['Вага', 'Склад', 'Фасування'] };
const variant = { variant_id: 'sku-1-pack', availableForCart: true, price_accepted: true,
  priceCents: 999, image_path: '/item.webp', description: copy.description };
const review = { productId: product.id, reviewedAt: '2026-11-25', sourceUrl: copy.source,
  saleUnit: '1 pack', variantIds: [variant.variant_id], editorialSha256: editorialFingerprint(copy),
  imageIdentityVerified: true, imageEvidenceUrl: 'https://maker.example/item-photo',
  imagePaths: { [variant.variant_id]: variant.image_path } };
const input = { product, variants: [variant], copy, review, technical: [], liveChecked: true,
  translations: { es: copy.esDescription, uk: copy.ukDescription,
    details: copy.details.map((_, index) => ({ es: copy.esDetails[index], uk: copy.ukDetails[index] })) } };

test('SEO verdict passes only with live technical and explicit product evidence', () => {
  assert.equal(seoVerdict(input).status, 'прошло');
  const missing = seoVerdict({ ...input, review: undefined });
  assert.equal(missing.status, 'проверить');
  assert.match(missing.evidenceGaps.join(' '), /продаваемой единицы и точного фото/);
  assert.match(missing.evidence.join(' '), /Редакционный источник/);
  const stale = seoVerdict({ ...input, review: { ...review, editorialSha256: 'old' } });
  assert.equal(stale.status, 'проверить');
  assert.match(stale.reasons.join(' '), /Текст изменился/);
  const changedImage = seoVerdict({ ...input, variants: [{ ...variant, image_path: '/other.webp' }] });
  assert.equal(changedImage.status, 'проверить');
  assert.match(changedImage.reasons.join(' '), /фото изменилось/);
});

test('SEO verdict identifies confirmed defects without calling unavailable evidence a defect', () => {
  const broken = seoVerdict({ ...input, variants: [{ ...variant, price_accepted: false }] });
  assert.equal(broken.status, 'ошибка');
  assert.match(broken.reasons.join(' '), /розничной цены/);
  const unreachable = seoVerdict({ ...input, liveChecked: false,
    liveUnavailable: 'Не удалось подтвердить живую страницу: timeout' });
  assert.equal(unreachable.status, 'проверить');
  assert.match(unreachable.reasons.join(' '), /timeout/);
  const catalogDown = seoVerdict({ ...input, variants: [], catalogUnavailable: 'Каталог недоступен',
    liveChecked: false });
  assert.equal(catalogDown.status, 'проверить');
  assert.doesNotMatch(catalogDown.reasons.join(' '), /нет вариантов/i);
});

test('SEO photo audit checks the selected variant image rather than the shared product image', () => {
  const selected = { ...variant, image_path: '/box.webp', variant_image_path: '/tube.webp' };
  const selectedReview = { ...review, imagePaths: { [variant.variant_id]: '/tube.webp' } };
  assert.equal(seoVerdict({ ...input, variants: [selected], review: selectedReview }).status, 'прошло');
  const stale = seoVerdict({ ...input, variants: [selected], review });
  assert.equal(stale.status, 'проверить');
  assert.match(stale.reasons.join(' '), /фото изменилось/);
});

test('approved shared manufacturer image requires the same audited asset and verified variant', () => {
  const approved = { ...review, imageIdentityVerified: false,
    sharedManufacturerImageApprovedAt: '2026-11-29' };
  assert.equal(seoVerdict({ ...input, review: approved }).status, 'прошло');
  assert.match(seoVerdict({ ...input, review: approved }).evidence.join(' '), /согласовано владельцем/);
  assert.equal(seoVerdict({ ...input, review: approved, variants: [{ ...variant, image_path: '/other.webp' }] }).status,
    'проверить');
  assert.equal(seoVerdict({ ...input, review: approved, variants: [{ ...variant, price_accepted: false }] }).status,
    'ошибка');
});

test('Churu editorial evidence is tied to the current copy', () => {
  const records = JSON.parse(readFileSync(new URL('../seo-review-records.json', import.meta.url), 'utf8'));
  const id = 'cmd-source-694e05cdc1b2582c';
  assert.equal(records[id].editorialSha256, editorialFingerprint(catalogEditorialContent[id]));
});

test('SEO work queue separates published families from closed review candidates', () => {
  const closed = { indexable: false, status: 'проверить' };
  assert.equal(seoWorkScope({ ...closed, id: 'hills-ster', indexable: true }).workScope, 'поддержка');
  assert.equal(seoWorkScope({ ...closed, id: 'heybopet-feeder', indexable: true }).workScope, 'поддержка');
  assert.equal(seoWorkScope({ ...closed, id: 'cats-atelier-sh-m-da100' }).workScope, 'проверяем сейчас');
  assert.equal(seoWorkScope({ ...closed, id: 'cmd-source-694e05cdc1b2582c' }).workScope, 'проверяем сейчас');
  assert.equal(seoWorkScope({ ...closed, id: 'leonardo-granula-start', status: 'ошибка' }).workScope, 'отложено');
});

test('live SEO separates review, errors and deferred pages from confirmed results', () => {
  const ok = seoVerdict(input);
  const unknown = seoVerdict({...input, liveChecked:false, liveUnavailable:'offline'});
  const conflict = seoVerdict({...input, technical:['noindex']});
  const deferred = {...conflict,id:'later',indexable:false};
  assert.equal(seoExitCode([ok,deferred]),0);
  assert.equal(seoExitCode([unknown,deferred]),2);
  assert.equal(seoExitCode([unknown,conflict]),1);
  assert.equal(seoExitCode([ok,deferred],'later'),1);
  assert.equal(seoExitCode([], 'missing'),2);
  const translation = seoVerdict({...input, translations:{...input.translations,uk:''}});
  assert.notEqual(seoExitCode([translation]),0);
});

test('availability, proven conflicts and missing evidence remain distinct', () => {
  const hidden = {...variant, availableForCart:false};
  const result = seoVerdict({...input,variants:[hidden],review:undefined});
  assert.equal(result.status,'ошибка');
  assert.equal(result.failures.length,1);
  assert.match(result.unavailable[0],/покупка недоступна/);
  assert.ok(result.evidenceGaps.length);
  assert.ok(seoVerdict({...input, variants:[hidden], technical:['wrong canonical']}).failures.length);
});

test('expected exclusions still fail if a hidden model returns or noindex is missing', async () => {
  const {expectedSeoState} = await import('../scripts/seo-verdict.mjs');
  const paused = {...variant,saleStatus:'unavailable'};
  assert.equal(expectedSeoState(product,[paused]),'paused');
  assert.equal(expectedSeoState(product,[paused,variant]),'published');
  assert.equal(expectedSeoState({...product,searchListingWithoutPurchase:true},[paused]),'published');
  assert.equal(expectedSeoState(product,[]),'published');
  const hidden = {...product,id:'heybopet-feeder',indexable:false,expectedState:'hidden'};
  assert.equal(expectedSeoState(hidden,[]),'hidden');
  const run = (variants, technical=[]) => seoVerdict({product:hidden,variants,technical,liveChecked:true});
  assert.deepEqual(run([]).failures,[]);
  assert.equal(seoExitCode([run([variant])]),1);
  assert.equal(seoExitCode([run([],['noindex missing'])]),1);
});

test('full scan separates missing history from drift and keeps single-product signoff strict', () => {
  const absent = seoVerdict({...input, review:null});
  assert.equal(seoExitCode([absent]),0);
  assert.equal(seoExitCode([absent], product.id),2);
  assert.equal(seoExitCode([seoVerdict({...input,review:{...review,editorialSha256:'old'}})]),2);
  assert.equal(seoExitCode([seoVerdict({...input,variants:[{...variant,image_path:'other'}]})]),2);
});

test('paused, mixed and discounted variants are states, a contradictory cart is a defect', () => {
  const paused = {...variant, availableForCart:false, orderable:false, saleStatus:'unavailable'};
  const run = variants => seoVerdict({...input, variants, review:null});
  assert.equal(seoExitCode([run([paused])]),0);
  assert.equal(seoExitCode([run([paused,{...variant,variant_id:'larger',referencePriceCents:1200}])]),0);
  assert.equal(seoExitCode([run([{...paused,availableForCart:true}])]),1);
  assert.equal(seoExitCode([run([{...variant, saleStatus:'available',availableForCart:false}])]),1);
  assert.equal(seoExitCode([run([])]),1);
});

test('unlisted pages still require noindex and a successful scan', () => {
  const closed = {...product,indexable:false,expectedState:'unlisted'};
  const run = extra => seoVerdict({product:closed,variants:[],liveChecked:true,...extra});
  assert.equal(seoExitCode([run({})]),0);
  assert.equal(seoExitCode([run({technical:['noindex missing']})]),1);
  assert.equal(seoExitCode([run({liveChecked:false})]),2);
});

test('a different pack URL raises a signal even without an editorial record', () => {
  const row = seoVerdict({...input,review:null,variants:[{...variant,variant_id:'leonardo-poultry-300g'}]});
  assert.equal(seoExitCode([row]),2);
  assert.match(row.needsReview.join(), /фасовки/);
});

test('only the intended HTTP response can enter the metadata checks', async () => {
  const {pageResponseIssue} = await import('../scripts/seo-verdict.mjs');
  const url = 'https://example.org/producto/foo';
  assert.equal(pageResponseIssue({url,status:404},url,'hidden'),null);
  assert.match(pageResponseIssue({url,status:404},url,'published'),/404/);
  assert.match(pageResponseIssue({url,status:200},url,'hidden'),/404/);
  assert.match(pageResponseIssue({url:url+'/',status:200},url,'published'),/редирект/);
  assert.equal(pageResponseIssue({url,status:200},url,'paused'),null);
});
