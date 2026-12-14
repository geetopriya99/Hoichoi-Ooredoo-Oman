import { BarChart3, Table2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fmt, longDate, monthKey, monthLabel, weekday } from '../lib/utils';
import { Card } from './ui/card';
import { Tabs } from './ui/tabs';
import { Skeleton } from './ui/skeleton';
import { Section } from './Section';
import DailyChart from './DailyChart';

export default function Accesses({ data, stats }) {
  const months = useMemo(() => [...new Set((data?.days || []).map((d) => monthKey(d.date)))], [data]);
  const [month, setMonth] = useState(null);
  const [view, setView] = useState('chart');
  useEffect(() => { if (!month && months.length) setMonth(months[months.length - 1]); }, [months, month]);

  const days = useMemo(() => {
    if (!data) return [];
    if (month === 'all') return data.days.filter((d) => !stats || d.date >= stats.launch.date);
    return data.days.filter((d) => monthKey(d.date) === month);
  }, [data, month, stats]);
  const rep = days.filter((d) => d.value != null);
  const total = rep.reduce((s, d) => s + d.value, 0);

  const tabs = [...months.map((m) => ({ value: m, label: monthLabel(m).replace(/ 20(\d\d)/, " ’$1") })), { value: 'all', label: 'Since launch' }];

  return (
    <Section
      id="accesses" number="01" eyebrow="Daily accesses"
      title="Every day, as reported."
      lede="Ooredoo Oman acquisitions by day. Hover a bar for the detail; switch months or see the full run since launch."
      aside={<Tabs value={month} onChange={setMonth} items={tabs} />}
    >
      <Card className="p-6 md:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex gap-10">
            <div><div className="eyebrow !text-[10px] text-lg">{month === 'all' ? 'Since launch' : month && monthLabel(month)}</div><div className="font-display text-3xl font-semibold text-soot">{fmt(total)}</div></div>
            <div><div className="eyebrow !text-[10px] text-lg">Daily average</div><div className="font-display text-3xl font-semibold text-soot">{rep.length ? (total / rep.length).toFixed(1) : '—'}</div></div>
            <div className="hidden sm:block"><div className="eyebrow !text-[10px] text-lg">Days reported</div><div className="font-display text-3xl font-semibold text-soot">{rep.length}<span className="text-lg font-light text-lg">/{days.length}</span></div></div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-off p-1">
            {[['chart', BarChart3, 'Chart'], ['table', Table2, 'Table']].map(([v, Icon, l]) => (
              <button key={v} onClick={() => setView(v)} aria-label={l} className={`grid size-8 place-items-center rounded-full transition ${view === v ? 'bg-white text-red shadow-sm' : 'text-lg hover:text-soot'}`}>
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>

        {!data ? <Skeleton className="h-[280px]" /> : view === 'chart' ? (
          <>
            <DailyChart days={days} />
            <div className="mt-3 flex items-center gap-5 font-mono text-[10px] text-lg">
              <span className="flex items-center gap-1.5"><span className="inline-block h-[1.5px] w-3 bg-[#d8d8d8]" /> zero</span>
              <span className="flex items-center gap-1.5"><span className="inline-block size-1 rounded-full bg-[#cfcfcf]" /> awaiting data</span>
            </div>
          </>
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-md border border-hair">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-off text-left"><tr className="eyebrow !text-[10px] text-lg"><th className="px-4 py-2.5 font-normal">Date</th><th className="px-4 py-2.5 font-normal">Day</th><th className="px-4 py-2.5 text-right font-normal">Accesses</th></tr></thead>
              <tbody>
                {[...days].reverse().map((d) => (
                  <tr key={d.date} className="border-t border-hair">
                    <td className="px-4 py-2 text-soot">{longDate(d.date)}</td>
                    <td className="px-4 py-2 text-lg">{weekday(d.date)}</td>
                    <td className="px-4 py-2 text-right font-display font-semibold tabular-nums text-soot">{d.value == null ? <span className="font-sans font-normal text-lg">—</span> : fmt(d.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Section>
  );
}
