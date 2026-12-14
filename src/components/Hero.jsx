import { CalendarDays, Flame, TrendingUp, Activity } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { fmt, longDate, monthLabel, shortDate } from '../lib/utils';
import { Skeleton } from './ui/skeleton';
import Delta from './Delta';

const Globe = lazy(() => import('./Globe'));

function Stat({ icon: Icon, label, value, foot }) {
  return (
    <div className="relative rounded-md border border-hair bg-white p-5">
      <div className="absolute inset-x-0 top-0 h-1 rounded-t-md bg-grad" />
      <div className="eyebrow flex items-center gap-2 !text-[10px] text-lg"><Icon className="size-3.5 text-red" />{label}</div>
      <div className="mt-3 font-display text-3xl font-semibold tracking-tight text-soot">{value}</div>
      <div className="mt-1.5 flex items-center gap-2 text-xs text-lg">{foot}</div>
    </div>
  );
}

export default function Hero({ stats, loading }) {
  return (
    <section id="top" className="mx-auto max-w-7xl px-5 pt-10 md:px-10 md:pt-14">
      <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <div className="eyebrow text-red">Strategic partnership · Live tracker</div>
          <div className="my-5 h-[3px] w-14 rounded-full bg-grad" />
          <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-tight text-soot md:text-[68px]">
            hoichoi <span className="font-light text-lg">×</span><br />Ooredoo Oman
          </h1>
          <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-mg">
            Daily accesses, the weekly bulk status, what's launching next and the creatives to promote it. Pulled live from source so the numbers here are always the latest.
          </p>

          <div className="mt-10">
            <div className="eyebrow !text-[10px] text-lg">Total accesses · as on {stats ? longDate(stats.latest.date) : '…'}</div>
            {loading && !stats ? (
              <Skeleton className="mt-3 h-20 w-64" />
            ) : (
              <div className="mt-1 flex items-end gap-4">
                <span className="text-grad font-display text-[84px] font-bold leading-none tracking-tighter md:text-[112px]">{fmt(stats?.total)}</span>
                {stats && (
                  <span className="mb-4 text-sm text-mg">
                    since launch<br /><span className="font-semibold text-soot">{longDate(stats.launch.date)}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <Suspense fallback={<div className="aspect-square w-full" />}>
          <Globe className="relative mx-auto aspect-square w-full max-w-[600px]" />
        </Suspense>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading && !stats
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32" />)
          : stats && (
              <>
                <Stat icon={Activity} label={`Latest day · ${shortDate(stats.latest.date)}`} value={fmt(stats.latest.value)} foot="accesses reported" />
                <Stat icon={TrendingUp} label="Last 7 days" value={fmt(stats.last7)} foot={<><Delta value={stats.last7Change} /> vs previous 7 days</>} />
                <Stat icon={CalendarDays} label={`${monthLabel(stats.monthKey)} to date`} value={fmt(stats.mtd)} foot={stats.prevMtd ? <><Delta value={stats.mtdChange} /> vs same days, {monthLabel(stats.prevMonthKey).split(' ')[0]}</> : <>avg {(stats.mtd / Number(stats.latest.date.slice(8))).toFixed(1)}/day this month</>} />
                <Stat icon={Flame} label="Best day" value={fmt(stats.best.value)} foot={<>{longDate(stats.best.date)} · avg {stats.avg.toFixed(0)}/day</>} />
              </>
            )}
      </div>
    </section>
  );
}
