import { Clapperboard, FolderOpen, Play, Sparkles, Timer, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { longDate, monthKey, monthLabel, todayISO } from '../lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs } from './ui/tabs';
import { Skeleton } from './ui/skeleton';
import { Section } from './Section';

const daysUntil = (iso) => Math.round((new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 864e5);

function KeyArt({ t, status }) {
  return (
    <div className="relative aspect-[32/11] overflow-hidden bg-velvet">
      {t.image ? (
        <img src={t.image} alt="" className="absolute inset-0 size-full object-cover object-[center_30%]" loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 140% at 85% 10%, #d20820 0%, #6d0550 55%, #2b0220 100%)' }} />
          <div className="absolute -right-4 -top-16 select-none font-display text-[220px] font-extrabold leading-none text-white/[0.08]">{t.title[0]}</div>
          <div className="absolute bottom-4 left-5 eyebrow !text-[9px] text-white/60">Key art · {t.title}</div>
        </>
      )}
      <div className="absolute right-4 top-4">{status}</div>
    </div>
  );
}

function TitleCard({ t }) {
  const d = t.releaseDate ? daysUntil(t.releaseDate) : null;
  const status = d == null
    ? <Badge variant="outline" className="border-white/30 bg-white/10 text-white backdrop-blur">Date TBA</Badge>
    : d <= 0
      ? <Badge className="bg-white text-soot"><Play className="size-3 fill-red text-red" />Streaming now</Badge>
      : <Badge variant="grad" className="shadow"><Timer className="size-3" />{d === 1 ? 'Tomorrow' : `In ${d} days`}</Badge>;

  return (
    <Card accent={false} className="group flex flex-col transition-shadow hover:shadow-[0_18px_50px_-20px_rgba(109,5,80,.35)]">
      <KeyArt t={t} status={status} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap gap-1.5">
          {t.type && <Badge variant={/movie|film/i.test(t.type) ? 'velvet' : 'default'}>{t.type}</Badge>}
          {t.genres.map((g) => <Badge key={g} variant="muted">{g}</Badge>)}
          {t.language && <Badge variant="outline">{t.language}</Badge>}
        </div>
        <h3 className="mt-4 font-display text-[28px] font-semibold leading-tight tracking-tight text-soot">{t.title}</h3>
        <div className="eyebrow mt-1 !text-[10px] text-lg">{t.releaseDate ? longDate(t.releaseDate) : 'Release date to be announced'}</div>
        <div className="my-4 h-[3px] w-10 rounded-full bg-grad" />
        {t.synopsis && <p className="text-[14px] leading-relaxed text-dg">{t.synopsis}</p>}
        <div className="mt-5 grid gap-3 text-[13px] sm:grid-cols-2">
          {t.director && <div><div className="eyebrow mb-1 flex items-center gap-1.5 !text-[9px] text-lg"><Clapperboard className="size-3" />Director</div><div className="text-soot">{t.director}</div></div>}
          {t.cast.length > 0 && <div><div className="eyebrow mb-1 flex items-center gap-1.5 !text-[9px] text-lg"><Users className="size-3" />Cast</div><div className="text-soot">{t.cast.join(', ')}</div></div>}
        </div>
        {t.appeal && <p className="mt-4 flex gap-2 rounded-xs bg-off p-3 text-[13px] text-mg"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-red" />{t.appeal}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {t.assetsUrl ? (
            <Button href={t.assetsUrl} size="sm"><FolderOpen />Partner assets</Button>
          ) : (
            <Badge variant="muted" className="h-8 px-3.5">Assets coming soon</Badge>
          )}
          {t.trailer && <Button href={t.trailer} size="sm" variant="outline"><Play />Trailer</Button>}
        </div>
      </div>
    </Card>
  );
}

export default function Titles({ data }) {
  const [filter, setFilter] = useState('all');
  const list = data?.titles || [];
  const today = todayISO();

  const next = useMemo(() => list.filter((t) => t.releaseDate && t.releaseDate > today).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))[0], [list, today]);

  const groups = useMemo(() => {
    const f = list.filter((t) =>
      filter === 'all' ? true : filter === 'upcoming' ? !t.releaseDate || t.releaseDate > today : t.releaseDate && t.releaseDate <= today
    );
    const m = new Map();
    for (const t of f) {
      const k = t.releaseDate ? monthKey(t.releaseDate) : 'tba';
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(t);
    }
    const keys = [...m.keys()].sort((a, b) => (a === 'tba' ? 1 : b === 'tba' ? -1 : filter === 'released' ? b.localeCompare(a) : a.localeCompare(b)));
    return keys.map((k) => ({ key: k, label: k === 'tba' ? 'Date to be announced' : monthLabel(k), items: m.get(k).sort((a, b) => (a.releaseDate || '').localeCompare(b.releaseDate || '')) }));
  }, [list, filter, today]);

  return (
    <Section
      id="titles" number="03" eyebrow="Content slate"
      title="What's on hoichoi, and what's next."
      lede="Latest and upcoming hoichoi originals with synopsis, cast and a direct link to each title's partner asset folder."
      aside={
        next && (
          <div className="relative min-w-64 overflow-hidden rounded-md bg-grad p-5 text-white">
            <div className="eyebrow !text-[10px] text-white/70">Up next</div>
            <div className="mt-1 font-display text-xl font-semibold leading-tight">{next.title}</div>
            <div className="mt-2 flex items-baseline gap-2"><span className="font-display text-4xl font-bold">{daysUntil(next.releaseDate)}</span><span className="text-sm text-white/80">days · {longDate(next.releaseDate)}</span></div>
          </div>
        )
      }
    >
      <Tabs className="mb-8" value={filter} onChange={setFilter} items={[{ value: 'all', label: 'All titles' }, { value: 'upcoming', label: 'Coming up' }, { value: 'released', label: 'Streaming now' }]} />
      {!data ? (
        <div className="grid gap-6 md:grid-cols-2"><Skeleton className="h-[520px]" /><Skeleton className="h-[520px]" /></div>
      ) : (
        <div className="space-y-14">
          {groups.map((g) => (
            <div key={g.key}>
              <div className="mb-5 flex items-center gap-4">
                <h3 className="font-display text-xl font-semibold text-soot">{g.label}</h3>
                <div className="h-px flex-1 bg-hair" />
                <span className="font-mono text-[11px] text-lg">{g.items.length} {g.items.length === 1 ? 'title' : 'titles'}</span>
              </div>
              <div className="grid gap-6 md:grid-cols-2">{g.items.map((t) => <TitleCard key={t.title} t={t} />)}</div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
