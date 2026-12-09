// Feed-only metadata for verified variants whose catalogue label mixes semantics.
const colors = {
  'yagu-7515987-studio': ['Gris', 'Серый', 'Сірий'],
  'yagu-7517033-toy': ['Azul', 'Синий', 'Синій'],
  'yagu-7516254-studio': ['Azul', 'Голубой', 'Блакитний'],
  'yagu-7516245-studio': ['Marrón', 'Коричневый', 'Коричневий'],
  'heybopet-hb-pwfs-s30s-white': ['Blanco', 'Белый', 'Білий'],
  'yagu-1127352': ['Antracita', 'Антрацит', 'Антрацит'],
  'yagu-1128036': ['Beige', 'Бежевый', 'Бежевий']
};

const colorOnly = new Set([
  'yagu-7515987-studio', 'yagu-7516254-studio', 'yagu-7516245-studio', 'heybopet-hb-pwfs-s30s-white'
]);
const scentedLitter = new Set(['cat-litter-yommy-tofu-verde-6l-pack', 'cat-litter-yommy-tofu-lavanda-6l-pack']);

export function merchantVariantAttributes(variantId, language, label) {
  const locale = { es: 0, ru: 1, uk: 2 }[language];
  const color = colors[variantId]?.[locale] || '';
  if (colorOnly.has(variantId)) return { color, size: '' };
  if (variantId === 'yagu-7517033-toy') return { color, size: label.replace(/^[^,]+,\s*/u, ''), explicit: true };
  if (color) return { color, size: label.split(' · ').slice(1).join(' · ') };
  // Scent is neither a color nor a supported Merchant variant attribute. Keep
  // scent in the title/description and each exact GTIN as a separate offer.
  if (scentedLitter.has(variantId)) {
    const size = label.split(' · ').find(part => /^\d+(?:[,.]\d+)?\s*[lл]$/iu.test(part)) || '';
    return { color, size, ungrouped: true, explicit: true };
  }
  return { color, size: label };
}
