// Feed-only metadata for verified variants whose catalogue label mixes semantics.
const colors = {
  'yagu-7515987-studio': ['Gris', 'Серый', 'Сірий', 'Grey'],
  'yagu-7517033-toy': ['Azul', 'Синий', 'Синій', 'Blue'],
  'yagu-7516254-studio': ['Azul', 'Голубой', 'Блакитний', 'Light blue'],
  'yagu-7516245-studio': ['Marrón', 'Коричневый', 'Коричневий', 'Brown'],
  'heybopet-hb-pwfs-s30s-white': ['Blanco', 'Белый', 'Білий', 'White'],
  'yagu-1127352': ['Antracita', 'Антрацит', 'Антрацит', 'Anthracite'],
  'yagu-1128036': ['Beige', 'Бежевый', 'Бежевий', 'Beige']
};

const colorOnly = new Set([
  'yagu-7515987-studio', 'yagu-7516254-studio', 'yagu-7516245-studio', 'heybopet-hb-pwfs-s30s-white'
]);
const scentedLitter = new Set(['cat-litter-yommy-tofu-verde-6l-pack', 'cat-litter-yommy-tofu-lavanda-6l-pack']);

export function merchantVariantAttributes(variantId, language, label) {
  const locale = { es: 0, ru: 1, uk: 2, en: 3 }[language];
  const color = colors[variantId]?.[locale] || '';
  if (colorOnly.has(variantId)) return { color, size: '' };
  if (variantId === 'yagu-7517033-toy') return { color, size: label.replace(/^[^,]+,\s*/u, ''), explicit: true };
  if (color) return { color, size: label.split(' · ').slice(1).join(' · ') };
  // The scent is a custom variant option, never a color or size.
  if (scentedLitter.has(variantId)) {
    const [scent, size = ''] = label.split(' · ');
    return { color, size: /^\d+(?:[,.]\d+)?\s*[lл]$/iu.test(size) ? size : '', scent, explicit: true };
  }
  return { color, size: label };
}
