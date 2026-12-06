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
    if (!item) continue;
    card.querySelector('[data-journal-price]').textContent = item.price;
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
  for (const group of article.querySelectorAll('[data-journal-list]')) {
    const boxes = Array.from(group.querySelectorAll('input'));
    const key = 'catmandog-journal-' + articleId + '-checklist-' + group.dataset.journalList;
    const values = get(key) ?? '';
    boxes.forEach((box, idx) => { box.checked = values[idx] === '1'; });
    group.addEventListener('change', () => {
      put(key, boxes.map(box => box.checked ? '1' : '0').join(''));
      if (boxes.every(box => box.checked)) trackJournalAction(articleId, 'journal_checklist_complete', group.dataset.journalList);
    });
  }
}
