import { CheckCircle2, CircleDashed, XCircle, Send } from 'lucide-react';
import { fmt, shortDate } from '../lib/utils';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Section } from './Section';
import Delta from './Delta';

function BulkStatus({ bulk, connected }) {
  if (!bulk) return <Badge variant="muted"><CircleDashed className="size-3" />{connected ? 'Awaiting confirmation' : 'Not logged'}</Badge>;
  const s = bulk.sent.toLowerCase();
  if (/^(y|sent|done)/.test(s)) return <Badge variant="good"><CheckCircle2 className="size-3" />Sent by Ooredoo</Badge>;
  if (/^(n|not)/.test(s)) return <Badge variant="bad"><XCircle className="size-3" />Not sent</Badge>;
  return <Badge variant="warn"><CircleDashed className="size-3" />{bulk.sent || 'Awaiting'}</Badge>;
}

function Spark({ daily }) {
  const max = Math.max(1, ...daily.map((v) => v || 0));
  return (
    <div className="flex h-8 items-end gap-[2px]" aria-hidden>
      {daily.map((v, i) => (
        <div key={i} className="w-2 rounded-t-[2px]" style={{ height: v == null ? 2 : Math.max(2, (v / max) * 32), background: v == null ? '#e5e5e5' : '#d20820', opacity: v == null ? 1 : 0.35 + 0.65 * (v / max) }} />
      ))}
    </div>
  );
}

export default function Weekly({ weeks, connected }) {
  return (
    <Section
      id="weekly" number="02" eyebrow="Weekly pulse"
      title="Week on week, with the bulk beside it."
      lede="Each week's accesses (Mon–Sun) next to whether Ooredoo's weekly bulk went out, so the effect of every push is visible."
    >
      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[1.3fr_1fr_0.8fr_1fr_1.6fr] gap-4 border-b border-hair bg-off/70 px-6 py-3 md:grid">
          {['Week', 'Accesses', 'Change', 'Daily shape', 'Ooredoo weekly bulk'].map((h) => <div key={h} className="eyebrow !text-[10px] text-lg">{h}</div>)}
        </div>
        {weeks.map((w, i) => (
          <div key={w.start} className="grid grid-cols-2 items-center gap-4 border-b border-hair px-6 py-4 last:border-0 md:grid-cols-[1.3fr_1fr_0.8fr_1fr_1.6fr]">
            <div>
              <div className="font-display font-semibold text-soot">{shortDate(w.start)} – {shortDate(w.end)}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-lg">{i === 0 && !w.complete ? `In progress · ${w.reportedDays}/7 days` : `Week ${weeks.length - i}`}</div>
            </div>
            <div className="text-right font-display text-2xl font-semibold tabular-nums text-soot md:text-left">{fmt(w.total)}</div>
            <div>{i === 0 && !w.complete ? <span className="text-xs text-lg">Partial</span> : <Delta value={w.change} />}</div>
            <Spark daily={w.daily} />
            <div className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-1">
              <BulkStatus bulk={w.bulk} connected={connected} />
              {w.bulk?.title && <span className="flex items-center gap-1 text-xs text-mg"><Send className="size-3 text-red" />{w.bulk.title}</span>}
              {w.bulk?.volume && <span className="text-xs text-lg">· {w.bulk.volume}</span>}
            </div>
          </div>
        ))}
      </Card>
    </Section>
  );
}
