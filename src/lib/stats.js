import { addDays, monthKey, pct, weekday } from './utils';

const sum = (arr) => arr.reduce((s, d) => s + (d.value || 0), 0);

export function computeStats(days) {
  const reported = days.filter((d) => d.value != null);
  if (!reported.length) return null;
  const latest = reported[reported.length - 1];
  const launch = reported.find((d) => d.value > 0) || reported[0];
  const byDate = new Map(reported.map((d) => [d.date, d.value]));
  const windowSum = (end, n) => { let s = 0; for (let i = 0; i < n; i++) s += byDate.get(addDays(end, -i)) || 0; return s; };

  const last7 = windowSum(latest.date, 7);
  const prev7 = windowSum(addDays(latest.date, -7), 7);
  const mk = monthKey(latest.date);
  const mtd = sum(reported.filter((d) => monthKey(d.date) === mk));
  const [y, m] = mk.split('-').map(Number);
  const pk = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  const dayN = Number(latest.date.slice(8));
  const prevMtd = sum(reported.filter((d) => monthKey(d.date) === pk && Number(d.date.slice(8)) <= dayN));
  const live = reported.filter((d) => d.date >= launch.date);
  const best = live.reduce((b, d) => (d.value > b.value ? d : b), live[0]);
  const total = sum(reported);

  return {
    total, latest, launch, best,
    last7, prev7, last7Change: pct(last7, prev7),
    mtd, prevMtd, mtdChange: pct(mtd, prevMtd), monthKey: mk, prevMonthKey: pk,
    avg: total / Math.max(1, live.length),
    liveDays: live.length,
  };
}

const mondayOf = (iso) => {
  const idx = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(weekday(iso));
  return addDays(iso, -idx);
};

export function computeWeeks(days, bulk = []) {
  const reported = days.filter((d) => d.value != null);
  if (!reported.length) return [];
  const launch = (reported.find((d) => d.value > 0) || reported[0]).date;
  const latest = reported[reported.length - 1].date;
  const weeks = [];
  for (let start = mondayOf(launch); start <= latest; start = addDays(start, 7)) {
    const end = addDays(start, 6);
    const inWeek = reported.filter((d) => d.date >= start && d.date <= end);
    weeks.push({
      start, end,
      total: sum(inWeek),
      reportedDays: inWeek.length,
      complete: inWeek.length === 7,
      bulk: bulk.find((b) => b.week && mondayOf(b.week) === start) || null,
      daily: Array.from({ length: 7 }, (_, i) => {
        const d = reported.find((x) => x.date === addDays(start, i));
        return d ? d.value : null;
      }),
    });
  }
  weeks.forEach((w, i) => { w.change = i ? pct(w.total, weeks[i - 1].total) : null; });
  return weeks.reverse();
}
