import { trackJournalAction } from './journal-feedback-client.js';

function downloadCalendar(date, label, filename) {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date)) return false;
  const format = value => value.toISOString().replaceAll(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const start = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(start.getTime())) return false;
  const end = new Date(start.getTime() + 86400000);
  const title = label.replace(/[\\,;]/gu, '\\$&').replace(/\r?\n/gu, '\\n');
  const text = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CatManDog//Journal//EN', 'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@catmandog.es', 'DTSTAMP:' + format(new Date()),
    'DTSTART;VALUE=DATE:' + format(start).slice(0, 8), 'DTEND;VALUE=DATE:' + format(end).slice(0, 8),
    'SUMMARY:' + title, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY',
    'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  const href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
  return true;
}
export function mountJournalCalendar(article) {
  const form = article?.querySelector('[data-journal-calendar]');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const { calendarTitle, calendarFile, calendarEvent } = form.dataset;
    if (downloadCalendar(form.elements.date.value, calendarTitle, calendarFile)) {
      trackJournalAction(article.dataset.journalArticle, 'journal_calendar_download', calendarEvent);
    }
  });
}
