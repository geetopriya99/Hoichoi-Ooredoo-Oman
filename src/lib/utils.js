import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...a) => twMerge(clsx(a));

export const fmt = (n) => (n == null ? '—' : n.toLocaleString('en-US'));
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const parts = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
export const shortDate = (iso) => { const { m, d } = parts(iso); return `${d} ${MONTHS[m - 1]}`; };
export const longDate = (iso) => { const { y, m, d } = parts(iso); return `${d} ${MONTHS[m - 1]} ${y}`; };
export const monthKey = (iso) => iso.slice(0, 7);
export const monthLabel = (key) => { const [y, m] = key.split('-').map(Number); return `${MONTHS_LONG[m - 1]} ${y}`; };
export const weekday = (iso) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(iso + 'T12:00:00').getDay()];
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const pct = (a, b) => (b ? ((a - b) / b) * 100 : null);
