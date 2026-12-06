import { trackJournalAction } from './journal-feedback-client.js';
import { sterilizationCopy } from './journal-sterilization-tools.js';

const prefix = 'catmandog-journal-cat-neutering-';
const get = key => {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
};
const put = (key, value) => {
  try { localStorage.setItem(prefix + key, value); } catch {}
};
function event(name, value) {
  trackJournalAction('cat-neutering', name, value);
}
function downloadCalendar(date, label) {
  const format = value => value.toISOString().replaceAll(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const start = new Date(date + 'T00:00:00Z');
  const end = new Date(start.getTime() + 86400000);
  const text = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CatManDog//Journal//EN', 'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@catmandog.es', 'DTSTAMP:' + format(new Date()),
    'DTSTART;VALUE=DATE:' + format(start).slice(0, 8), 'DTEND;VALUE=DATE:' + format(end).slice(0, 8),
    'SUMMARY:' + label, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY',
    'DESCRIPTION:' + label, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  const href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = href;
  link.download = 'catmandog-vet-visit.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
export function mountSterilizationTools(root, language, getProduct) {
  const article = root.querySelector('[data-journal-sterilization]');
  if (!article) return;
  const copy = sterilizationCopy[language];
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
    button.hidden = false;
  }
  for (const group of article.querySelectorAll('[data-journal-list]')) {
    const boxes = Array.from(group.querySelectorAll('input'));
    const key = 'checklist-' + group.dataset.journalList;
    const values = get(key) ?? '';
    boxes.forEach((box, idx) => { box.checked = values[idx] === '1'; });
    group.addEventListener('change', () => {
      put(key, boxes.map(box => box.checked ? '1' : '0').join(''));
      if (boxes.every(box => box.checked)) event('journal_checklist_complete', group.dataset.journalList);
    });
  }
  article.querySelector('[data-journal-profile]').addEventListener('click', () => event('journal_profile_open', 'profile'));
  article.querySelector('[data-journal-calendar]').addEventListener('submit', ev => {
    ev.preventDefault();
    downloadCalendar(ev.currentTarget.elements.date.value, copy.date);
    event('journal_calendar_download', 'recheck');
  });
}
