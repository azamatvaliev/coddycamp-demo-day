import { tr } from '../i18n/LangContext';

export const fmtDate = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  return `${x.getDate()} ${tr('cal.monthsShort')[x.getMonth()]} ${x.getFullYear()}`;
};

export const fmtShort = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  return `${String(x.getDate()).padStart(2, '0')}.${String(x.getMonth() + 1).padStart(2, '0')}`;
};

export const fmtDateTime = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  return `${fmtDate(x)}, ${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
};

// <input type="date"> uchun YYYY-MM-DD (mahalliy vaqt)
export const toInputDate = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const sameDay = (a, b) => toInputDate(a) === toInputDate(b);

// Dedlayn holati: overdue / today / soon / ok
export const deadlineState = (deadline, status) => {
  if (!deadline || status === 'done') return null;
  const now = new Date();
  const d = new Date(deadline);
  const days = Math.ceil((d - now) / 86400000);
  if (d < now) return { kind: 'overdue', text: tr('dl.overdue') };
  if (sameDay(d, now)) return { kind: 'today', text: tr('dl.today') };
  return { kind: days <= 3 ? 'soon' : 'ok', text: tr('dl.left', { n: days }) };
};
