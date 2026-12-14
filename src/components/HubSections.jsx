import { Check, Copy, Download, Image as ImageIcon, Lightbulb, MessageCircle, Target, UserRound } from 'lucide-react';
import { useState } from 'react';
import { longDate } from '../lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { EmptyState, Section } from './Section';

const NOT_CONNECTED = 'Connect the Partner Hub Google Sheet to publish this section.';

function FlyerCard({ f }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(f.message); setCopied(true); setTimeout(() => setCopied(false), 1800); };
  return (
    <Card accent={false} className="flex flex-col">
      <div className="relative aspect-[4/5] bg-off">
        {f.image ? <img src={f.image} alt={f.title} className="absolute inset-0 size-full object-cover" loading="lazy" referrerPolicy="no-referrer" /> : <div className="grid size-full place-items-center text-lg"><ImageIcon /></div>}
        {f.status && <Badge variant="grad" className="absolute left-3 top-3">{f.status}</Badge>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="font-display text-lg font-semibold text-soot">{f.title}</div>
        {f.liveFrom && <div className="eyebrow mt-0.5 !text-[10px] text-lg">Live from {longDate(f.liveFrom)}</div>}
        {f.message && (
          <div className="mt-4 rounded-md rounded-tl-none bg-[#dcf8c6] p-3 text-[13px] leading-relaxed whitespace-pre-line text-[#1f2c34] shadow-sm">{f.message}</div>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {f.message && <Button size="sm" variant="whatsapp" href={`https://wa.me/?text=${encodeURIComponent(f.message + (f.cta ? `\n${f.cta}` : ''))}`}><MessageCircle />Share</Button>}
          {f.message && <Button size="sm" variant="outline" onClick={copy}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy text'}</Button>}
          {f.sourceUrl && <Button size="sm" variant="ghost" href={f.sourceUrl}><Download />Original</Button>}
        </div>
      </div>
    </Card>
  );
}

export function Flyers({ hub }) {
  const flyers = hub?.flyers || [];
  return (
    <Section id="flyers" number="04" eyebrow="Flyers and banners" title="Ready to forward."
      lede="Approved flyer and banner creatives with ready-to-use copy. Share them, copy the text, or download the original artwork.">
      {flyers.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{flyers.map((f, i) => <FlyerCard key={i} f={f} />)}</div>
      ) : (
        <EmptyState icon={ImageIcon} title="No flyers or banners published yet">{hub && !hub.connected ? NOT_CONNECTED : 'New creatives will appear here as soon as they are added.'}</EmptyState>
      )}
    </Section>
  );
}

const statusVariant = (s) => (/live|done|complete/i.test(s) ? 'good' : /progress|ongoing|running/i.test(s) ? 'warn' : 'outline');

export function Initiatives({ hub }) {
  const list = hub?.initiatives || [];
  return (
    <Section id="initiatives" number="05" eyebrow="Growing engagement" title="What we're doing to grow it."
      lede="The initiatives hoichoi is running with Ooredoo Oman to lift sign-ups and viewing, and where each one stands.">
      {list.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((it, i) => (
            <Card key={i} className="flex flex-col p-6">
              <div className="flex items-start justify-between">
                <span className="font-display text-4xl font-bold text-off [-webkit-text-stroke:1px_#e2e2e2]">{String(i + 1).padStart(2, '0')}</span>
                {it.status && <Badge variant={statusVariant(it.status)}>{it.status}</Badge>}
              </div>
              <div className="mt-3 font-display text-lg font-semibold leading-snug text-soot">{it.title}</div>
              {it.detail && <p className="mt-2 text-[13.5px] leading-relaxed text-mg">{it.detail}</p>}
              <div className="mt-auto flex flex-wrap gap-4 pt-5 text-xs text-lg">
                {it.owner && <span className="flex items-center gap-1.5"><UserRound className="size-3.5" />{it.owner}</span>}
                {it.target && <span className="flex items-center gap-1.5"><Target className="size-3.5" />{it.target}</span>}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Lightbulb} title="Initiatives coming soon">{hub && !hub.connected ? NOT_CONNECTED : 'Engagement plans will be listed here.'}</EmptyState>
      )}
    </Section>
  );
}
