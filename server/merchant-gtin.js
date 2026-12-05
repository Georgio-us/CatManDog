import { merchantDeliveryRetailGtin } from './merchant-delivery-assortment.js';

// Verified retail units keyed by storefront SKU. Supplier case GTINs belong
// here only when the case itself is the unit offered to the customer.
const verifiedRetailGtins = new Map([
  // Distrivet, ACANA and ORIJEN price lists (2026-10-29)
  ['cmd-source-sku-056ca5c0a341fff1', '064992525606'], // ACANA Adult Dog 6 kg
  ['cmd-source-sku-e8da119abc72f104', '064992523602'], // ACANA Adult Small Breed 6 kg
  ['cmd-source-sku-b055f90a65e86239', '064992560119'], // ACANA Classics Prairie Poultry 9.7 kg
  ['cmd-source-sku-86be6181dcb9b00a', '064992730987'], // ACANA Dog Coldwater Fish 6 kg
  ['cmd-source-sku-a381b318c9f10c8d', '064992730901'], // ACANA Dog Red Meat 6 kg
  ['cmd-source-sku-d31c7ed51af2e7fc', '064992543600'], // ACANA Highest Protein Ranchlands 6 kg
  ['cmd-source-sku-f5abb44131a44a05', '064992500603'], // ACANA Puppy 6 kg
  ['cmd-source-sku-eca654eedc2e3e73', '064992730826'], // ACANA Singles Beef with Pumpkin 6 kg
  ['cmd-source-sku-c1f3fa4057017ebb', '064992571603'], // ACANA Singles Free-Run Duck 6 kg
  ['orijen-original-340g', '064992280345'],
  ['orijen-six-fish-340g', '064992281342'], // Six Fish Cat
  ['dog-orijen-original-6-', '064992182601'],
  ['dog-orijen-puppy-6-', '064992180607'],
  ['dog-orijen-six-fish-6-', '064992183608'],
  ['dog-orijen-small-breed-4-5-', '064992714772'],

  // Albet, Leonardo price list (2026-03-01)
  ['leonardo-light-1800g', '4002633753816'],
  ['leonardo-wet-pure-chicken-85g', '4002633756312'],
  ['leonardo-fresh-salmon-1500g', '4002633757210'],

  // Pilesan product sheets, Uniko and Sanicat
  ['cat-litter-uniko-tofu-6l-pack', '8428540772393'],
  ['cat-litter-uniko-tofu-18l-pack', '8428540772386'],
  ['cat-litter-sanicat-clumping-unscented-8l-pack', '8411514805845'],

  // Manufacturer references 54111MFG012 and 15987
  ['yagu-M0295-studio', '8414580004716'],
  ['yagu-7515987-studio', '5414365456535'],

  // Yagu, confirmed retail units for the received assortment
  ['yagu-1127352', '8433872089767'],
  ['yagu-1127842', '8433872102930'],
  ['yagu-1127893', '8433872103449'],
  ['yagu-1128036', '8433872104835'],
  ['yagu-1128082', '8433872103272'],
  ['yagu-7510074-studio', '5414365262242'],
  ['yagu-7510082-studio', '5414365262488'],
  ['yagu-7514626-catalog-pack', '5414365420031'],
  ['yagu-7514629-catalog-pack', '5414365420093'],
  ['yagu-7514696-studio', '5414365426873'],
  ['yagu-7514697-studio', '5414365426880'],
  ['yagu-7515817-catalog-pack', '5414365450168'],
  ['yagu-7516214-studio', '5414365461829'],
  ['yagu-7516245-studio', '5414365462611'],
  ['yagu-7516254-studio', '5414365462888'],
  ['yagu-7517019-catalog-pack', '5414365116217'],
  ['yagu-7570675-studio', '5413382007706'],
  ['yagu-7570678-studio', '5413382007638'],

  // Yommy packing documentation, YM4405, one 6 L bag
  ['cat-litter-yommy-tofu-lavanda-6l-pack', '8435419444053'],

  // Retail labels read by the owner (2026-11-28)
  ['cat-litter-yommy-tofu-verde-6l-pack', '8435419444091'],
  ['heybopet-hb-pwfs-s30s-white', '6978711260331']
]);

export function merchantGtin(variantId, catalogEan) {
  const reviewedDeliveryGtin = merchantDeliveryRetailGtin(variantId);
  const gtin = reviewedDeliveryGtin === undefined
    ? verifiedRetailGtins.get(variantId) ?? String(catalogEan ?? '').trim()
    : reviewedDeliveryGtin ?? '';
  if (!/^(?:\d{8}|\d{12,14})$/u.test(gtin) || /^0+$/u.test(gtin)) return '';
  const sum = [...gtin].reverse().reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return sum % 10 === 0 ? gtin : '';
}
