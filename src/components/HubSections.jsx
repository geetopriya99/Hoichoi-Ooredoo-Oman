import { CalendarClock, Check, CheckCircle2, Copy, FolderOpen, Image as ImageIcon, Loader, MessageCircle, MessageSquareText, PanelTop } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn, longDate, parts, todayISO } from '../lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs } from './ui/tabs';
import { Skeleton } from './ui/skeleton';
import { EmptyState, Section } from './Section';

const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const daysUntil = (iso) => Math.round((new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 864e5);
const formatIcon = (f) => (/whatsapp/i.test(f) ? MessageCircle : /banner/i.test(f) ? PanelTop : /sms/i.test(f) ? MessageSquareText : ImageIcon);

function CopyBlock({ label, text, bangla }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  return (
    <div className="rounded-md bg-off p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="eyebrow !text-[9px] text-lg">{label}</span>
        <button onClick={copy} className="flex items-center gap-1 text-[11px] font-semibold text-mg transition hover:text-red">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className={cn('whitespace-pre-line text-[13.5px] leading-relaxed text-dg', bangla && 'font-bangla text-[15px]')}>{text}</p>
    </div>
  );
}

function Status({ c }) {
  if (c.url) return <Badge variant="good"><CheckCircle2 className="size-3" />Ready</Badge>;
  if (!c.date) return <Badge variant="muted">Date TBA</Badge>;
  const d = daysUntil(c.date);
  if (d < 0) return <Badge variant="warn"><Loader className="size-3" />In production</Badge>;
  return <Badge variant="outline"><CalendarClock className="size-3" />{d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days`}</Badge>;
}

function Row({ c, next }) {
  const Icon = formatIcon(c.format);
  const { d, m } = c.date ? parts(c.date) : {};
  const hasCopy = c.copyBn || c.copyEn;
  return (
    <Card accent={next} className={cn('p-5 md:p-6', next && 'shadow-[0_18px_50px_-24px_rgba(109,5,80,.4)]')}>
      <div className="grid gap-5 md:grid-cols-[72px_1fr_auto] md:items-center">
        <div className={cn('flex size-[72px] flex-col items-center justify-center rounded-md', next ? 'bg-grad text-white' : 'bg-off text-soot')}>
          {c.date ? (<><span className="font-display text-[28px] font-bold leading-none">{d}</span><span className={cn('eyebrow mt-1 !text-[10px]', next ? 'text-white/75' : 'text-lg')}>{MON[m - 1]}</span></>) : <span className="eyebrow !text-[10px] text-lg">TBA</span>}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={/whatsapp/i.test(c.format) ? 'red' : /banner/i.test(c.format) ? 'velvet' : 'default'}><Icon className="size-3" />{c.format || 'Creative'}</Badge>
            <Status c={c} />
            {next && <span className="eyebrow !text-[9px] text-red">Up next</span>}
          </div>
          <div className="mt-2 font-display text-xl font-semibold leading-snug text-soot">{c.title}</div>
          {c.date && <div className="mt-0.5 text-xs text-lg">Delivery {longDate(c.date)}</div>}
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          {c.url ? (
            <Button href={c.url} size="sm"><FolderOpen />Open creatives</Button>
          ) : (
            <Badge variant="muted" className="h-8 px-3.5">{c.notApplicable ? 'Text only' : 'Creatives coming soon'}</Badge>
          )}
          {c.copyEn && /whatsapp/i.test(c.format) && (
            <Button size="sm" variant="whatsapp" href={`https://wa.me/?text=${encodeURIComponent(c.copyEn)}`}><MessageCircle />Share</Button>
          )}
        </div>
      </div>
      {(c.image || hasCopy) && (
        <div className={cn('mt-5 grid gap-4 border-t border-hair pt-5', c.image && 'md:grid-cols-[220px_1fr]')}>
          {c.image && (
            <a href={c.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-md bg-off">
              <img src={c.image} alt={c.title} className="w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
            </a>
          )}
          {hasCopy && (
            <div className="grid content-start gap-3 sm:grid-cols-2">
              {c.copyBn && <CopyBlock label="Copy · Bengali" text={c.copyBn} bangla />}
              {c.copyEn && <CopyBlock label="Copy · English" text={c.copyEn} />}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export function Flyers({ data }) {
  const items = data?.items || [];
  const formats = useMemo(() => [...new Set(items.map((c) => c.format).filter(Boolean))], [items]);
  const [filter, setFilter] = useState('all');
  const today = todayISO();
  const sorted = useMemo(() => [...items].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')), [items]);
  const next = sorted.find((c) => c.date && c.date >= today);
  const shown = sorted.filter((c) => filter === 'all' || c.format === filter);

  return (
    <Section
      id="flyers" number="04" eyebrow="Flyers and banners" title="The creative calendar."
      lede="Every flyer, banner and SMS planned for Ooredoo Oman, with its delivery date. Creatives and copy appear here the moment they're ready."
      aside={formats.length > 1 && <Tabs value={filter} onChange={setFilter} items={[{ value: 'all', label: 'All' }, ...formats.map((f) => ({ value: f, label: f.replace(/flyer/i, 'flyers').replace(/banner$/i, 'Banners') }))]} />}
    >
      {!data ? (
        <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
      ) : shown.length ? (
        <div className="space-y-4">{shown.map((c, i) => <Row key={c.title + i} c={c} next={c === next} />)}</div>
      ) : (
        <EmptyState icon={ImageIcon} title="No flyers or banners scheduled yet">New creatives will appear here as soon as they are planned.</EmptyState>
      )}
    </Section>
  );
}
