import * as XLSX from 'xlsx';
import { SHEETS, CACHE_MINUTES } from './config.js';

const cache = new Map();

async function loadWorkbook(id, force) {
  const hit = cache.get(id);
  if (!force && hit && Date.now() - hit.at < CACHE_MINUTES * 60_000) return hit.wb;
  const res = await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`, { redirect: 'follow' });
  if (!res.ok) throw new Error(`Google Sheets returned ${res.status} — is the sheet shared as "Anyone with the link"?`);
  const wb = XLSX.read(Buffer.from(await res.arrayBuffer()), { cellDates: true });
  cache.set(id, { wb, at: Date.now() });
  return wb;
}

// =HYPERLINK("url","label") cells carry their URL in the formula, not in cell.l
const formulaLink = (f) => f?.match(/^=?\s*HYPERLINK\(\s*"(https?:\/\/[^"]+)"/i)?.[1] || null;

// Rows as objects keyed by trimmed header; each value { v, link }
function rows(ws) {
  if (!ws || !ws['!ref']) return [];
  const range = XLSX.utils.decode_range(ws['!ref']);
  const headers = [];
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell = ws[XLSX.utils.encode_cell({ r: range.s.r, c })];
    headers.push(cell ? String(cell.v).trim() : '');
  }
  const out = [];
  for (let r = range.s.r + 1; r <= range.e.r; r++) {
    const row = {};
    let any = false;
    headers.forEach((h, i) => {
      if (!h) return;
      const cell = ws[XLSX.utils.encode_cell({ r, c: range.s.c + i })];
      if (!cell || cell.v === '' || cell.v == null) return;
      any = true;
      let v = cell.v;
      if (typeof v === 'string') v = v.trim();
      const link = cell.l?.Target || formulaLink(cell.f) || (typeof v === 'string' && /^https?:\/\//.test(v) ? v : null);
      row[h] = { v, w: cell.w, link };
    });
    if (any) out.push(row);
  }
  return out;
}

const pick = (row, ...names) => {
  const keys = Object.keys(row);
  for (const n of names) {
    const k = keys.find((k) => k.toLowerCase().replace(/[^a-z]/g, '').startsWith(n));
    if (k) return row[k];
  }
  return null;
};
const text = (cell) => (cell ? (cell.v instanceof Date ? isoDate(cell.v) : String(cell.v)) : '');
const isoDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function parseDate(cell) {
  if (!cell) return null;
  const w = String(cell.w || '').trim();
  const mw = w.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); // dd/mm/yyyy as displayed
  if (mw) return `${mw[3]}-${mw[2].padStart(2, '0')}-${mw[1].padStart(2, '0')}`;
  if (cell.v instanceof Date) {
    // SheetJS returns local-midnight dates; nudge to avoid DST/timezone edge
    const d = new Date(cell.v.getTime() + 12 * 3600_000);
    return isoDate(d);
  }
  const s = String(cell.v).trim();
  let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/); // dd/mm/yyyy
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  const d = new Date(s);
  return isNaN(d) ? null : isoDate(d);
}

function driveImage(url) {
  if (!url) return null;
  const m = url.match(/\/d\/([\w-]{20,})/) || url.match(/[?&]id=([\w-]{20,})/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600` : url;
}

// ─── Endpoints ────────────────────────────────────────────────────────────────
export async function access(force) {
  const wb = await loadWorkbook(SHEETS.access, force);
  const byDate = new Map();
  const tabs = [];
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    const grid = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    let count = 0;
    for (let r = 0; r < grid.length; r++) {
      const addr = (c) => ws[XLSX.utils.encode_cell({ r, c })];
      const date = parseDate(addr(0));
      if (!date) continue;
      const raw = addr(1)?.v;
      const value = raw === '' || raw == null || isNaN(Number(raw)) ? null : Number(raw);
      count++;
      // later tabs override earlier ones only when they carry a number
      if (!byDate.has(date) || value != null) byDate.set(date, { date, value, tab: name });
    }
    tabs.push({ name, rows: count });
  }
  const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return { tabs, days };
}

export async function titles(force) {
  const wb = await loadWorkbook(SHEETS.titles, force);
  const tab = wb.SheetNames.find((n) => /title|calendar/i.test(n)) || wb.SheetNames[0];
  const list = rows(wb.Sheets[tab])
    .map((r) => {
      const release = pick(r, 'releasedate', 'release');
      const assets = pick(r, 'creativeslink', 'assets', 'partnerassets');
      return {
        month: (pick(r, 'month')?.w || text(pick(r, 'month'))).replace(/-\s*/, ' ').trim(),
        title: text(pick(r, 'title')),
        type: text(pick(r, 'type')),
        language: text(pick(r, 'language')),
        genres: text(pick(r, 'genre')).split('|').map((s) => s.trim()).filter(Boolean),
        releaseDate: parseDate(release),
        releaseLabel: release ? release.w || text(release) : '',
        synopsis: text(pick(r, 'synopsis')),
        creativesShared: /shared|yes/i.test(text(pick(r, 'creativesshared'))),
        assetsLabel: text(assets),
        assetsUrl: assets?.link || null,
        director: text(pick(r, 'director')),
        cast: text(pick(r, 'cast')).split(',').map((s) => s.trim()).filter(Boolean),
        appeal: text(pick(r, 'notableappeal', 'appeal')),
        image: driveImage(pick(r, 'image', 'poster', 'keyart')?.link || text(pick(r, 'image', 'poster', 'keyart')) || null),
        trailer: pick(r, 'trailer')?.link || null,
      };
    })
    .filter((t) => t.title);
  return { titles: list };
}

export async function hub(force) {
  if (!SHEETS.hub) return { connected: false, flyers: [], bulk: [], initiatives: [], updates: [] };
  const wb = await loadWorkbook(SHEETS.hub, force);
  const tab = (key) => {
    const name = wb.SheetNames.find((n) => n.toLowerCase().replace(/[^a-z]/g, '').startsWith(key));
    return name ? rows(wb.Sheets[name]) : [];
  };
  return {
    connected: true,
    flyers: tab('flyer').map((r) => {
      const img = pick(r, 'flyerimage', 'image', 'creative');
      return {
        title: text(pick(r, 'title')),
        image: driveImage(img?.link || text(img)),
        sourceUrl: img?.link || null,
        message: text(pick(r, 'whatsapp', 'message', 'copy')),
        cta: pick(r, 'cta', 'link')?.link || null,
        liveFrom: parseDate(pick(r, 'livefrom', 'date')),
        status: text(pick(r, 'status')),
      };
    }).filter((f) => f.title || f.image),
    bulk: tab('weeklybulk').map((r) => ({
      week: parseDate(pick(r, 'week')),
      sent: text(pick(r, 'sent')),
      volume: text(pick(r, 'volume', 'base', 'smscount')),
      title: text(pick(r, 'titlepromoted', 'title', 'content')),
      confirmedBy: text(pick(r, 'confirmed')),
      notes: text(pick(r, 'notes')),
    })).filter((b) => b.week),
    initiatives: tab('initiative').map((r) => ({
      title: text(pick(r, 'initiative', 'title')),
      detail: text(pick(r, 'description', 'detail')),
      owner: text(pick(r, 'owner')),
      status: text(pick(r, 'status')),
      target: text(pick(r, 'target', 'date')),
    })).filter((i) => i.title),
    updates: tab('global').map((r) => ({
      date: parseDate(pick(r, 'date')),
      category: text(pick(r, 'category')),
      headline: text(pick(r, 'headline', 'title')),
      detail: text(pick(r, 'details', 'detail')),
      link: pick(r, 'link')?.link || null,
    })).filter((u) => u.headline),
  };
}


// Flyers & banners calendar — a tab in the titles spreadsheet named like "Flyers and Banners"
const blank = (s) => !s || /^(tbd|tba|n\/?a|-|—)$/i.test(s.trim());
const isFile = (url) => /\/file\/d\/|[?&]id=|\.(png|jpe?g|webp|gif)(\?|$)/i.test(url || '');

export async function creatives(force) {
  const wb = await loadWorkbook(SHEETS.titles, force);
  const name = wb.SheetNames.find((n) => /flyer|banner|creative/i.test(n));
  if (!name) return { items: [] };
  const items = rows(wb.Sheets[name])
    .map((r) => {
      const linkCell = pick(r, 'creativeslink', 'creative', 'link');
      const url = linkCell?.link || null;
      const bn = text(pick(r, 'copiesbengali', 'bengali'));
      const en = text(pick(r, 'copiesenglish', 'english'));
      return {
        title: text(pick(r, 'title')),
        format: text(pick(r, 'format')),
        date: parseDate(pick(r, 'deliverydate', 'date')),
        url,
        image: url && isFile(url) ? driveImage(url) : null,
        notApplicable: /^n\/?a$/i.test(text(linkCell)),
        copyBn: blank(bn) ? '' : bn,
        copyEn: blank(en) ? '' : en,
      };
    })
    .filter((c) => c.title);
  return { tab: name, items };
}
