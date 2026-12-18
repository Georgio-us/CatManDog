import { trackJournalAction } from './journal-feedback-client.js';

const get = key => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const put = (key, value) => {
  try { localStorage.setItem(key, value); } catch {}
};

export function mountJournalArticleTools(article, getProduct) {
  if (!article) return;
  const articleId = article.dataset.journalArticle;
  for (const card of article.querySelectorAll('[data-journal-sku]')) {
    const button = card.querySelector('[data-add-variant]');
    const item = getProduct(button.dataset.productId, button.dataset.addVariant);
    if (!item || card.hasAttribute('data-product-ready')) continue;
    card.setAttribute('data-product-ready', '');
    const price = card.querySelector('[data-journal-price]');
    price.textContent = item.price;
    if (item.offerPercent) {
      const previous = document.createElement('del');
      previous.className = 'offer-regular';
      previous.textContent = item.regularPrice;
      price.append(' ', previous, ` (-${item.offerPercent}%)`);
    }
    if (item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 80;
      img.height = 80;
      card.querySelector('[data-journal-product]').prepend(img);
    }
    button.hidden = !item.orderable;
  }
  // Catalog completion only fills product slots. Keep existing checklist state and handlers.
  if (article.hasAttribute('data-checklists-ready')) return;
  article.setAttribute('data-checklists-ready', '');
  for (const group of article.querySelectorAll('[data-journal-list]')) {
    const boxes = Array.from(group.querySelectorAll('input'));
    const key = 'catmandog-journal-' + articleId + '-checklist-' + group.dataset.journalList;
    const values = get(key) ?? '';
    boxes.forEach((box, idx) => { box.checked = values[idx] === '1'; });
    const summary = group.nextElementSibling?.matches('[data-journal-checklist-progress]') ? group.nextElementSibling : null;
    const updateProgress = checked => {
      if (!summary) return;
      summary.querySelector('progress').value = checked;
      summary.querySelector('[data-journal-checked-count]').textContent = summary.dataset.countLabel
        .replace('{checked}', String(checked)).replace('{total}', String(boxes.length));
      summary.querySelector('[data-journal-check-reset]').disabled = checked === 0;
    };
    updateProgress(boxes.filter(box => box.checked).length);
    group.addEventListener('change', () => {
      put(key, boxes.map(box => box.checked ? '1' : '0').join(''));
      const checked = boxes.filter(box => box.checked).length;
      updateProgress(checked);
      if (checked === boxes.length) trackJournalAction(articleId, 'journal_checklist_complete', group.dataset.journalList);
    });
    summary?.querySelector('[data-journal-check-reset]').addEventListener('click', () => {
      boxes.forEach(box => { box.checked = false; });
      put(key, '');
      updateProgress(0);
      boxes[0]?.focus();
    });
  }
}
