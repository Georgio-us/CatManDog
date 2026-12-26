export const selectedLabel = { en: "Selection", es:'Selección', ru:'Выбрано', uk:'Вибрано' };

export function catalogControls(params, translate, escape, action, pending = false) {
  const t = text => escape(translate(text));
  const options = [['popular','По умолчанию'],['low','Сначала дешевле'],['high','Сначала дороже'],['name','По названию']];
  return `<form class="catalog-search search-combo" action="${escape(action)}" data-search-form="catalog" role="search">
    <label class="visually-hidden" for="catalog-search">${t('Поиск по каталогу')}</label>
    <div class="search-combo-field">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
      <input id="catalog-search" name="q" data-search-input type="search" value="${escape(params.get('q') || '')}" placeholder="${t('Название товара или бренд')}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="catalog-search-suggestions" aria-expanded="false">
    </div>
    <div class="search-suggestions" id="catalog-search-suggestions" hidden></div>
  </form><select id="sort" aria-label="${t('Сортировка товаров')}"${pending ? ' disabled' : ''}>${options.map(([id,label]) =>
    `<option value="${id}"${params.get('sort') === id ? ' selected' : ''}>${t(label)}</option>`).join('')}</select>`;
}

export function priceFilter(limit, max, money, translate, pending = false) {
  const disabled = pending ? ' disabled' : '';
  return `<div class="filter-price"><h3>${translate('Цена')}</h3><label for="price-range">${translate('До')} <span id="price-label">${money(limit)}</span></label><input id="price-range" type="range" min="1" max="${max}" value="${limit}" step="1"${disabled}><button class="text-link" style="background:none" data-reset${disabled}>${translate('Сбросить фильтры')}</button></div>`;
}

export function discountFilter(area, active, language, pending = false) {
  const label = {en: "On offer", es:'Solo ofertas',ru:'Только со скидкой',uk:'Тільки зі знижкою'}[language];
  return `<button type="button" class="offer-toggle" data-offer-filter="${area}" aria-pressed="${active}" data-no-translate${pending ? ' disabled' : ''}>${label}</button>`;
}
