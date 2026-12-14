import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

const LINKS = [
  ['accesses', 'Accesses'], ['weekly', 'Weekly pulse'], ['titles', 'Titles'],
  ['flyers', 'Flyers & banners'], ['initiatives', 'Initiatives'],
];

export function Lockup({ className }) {
  return (
    <div className={cn('flex items-center gap-2.5 font-display', className)}>
      <img src="/logos/hoichoi.png" alt="hoichoi" className="h-[22px] w-auto" />
      <span className="text-lg font-light text-lg">×</span>
      <img src="/logos/ooredoo.png" alt="Ooredoo" className="h-[20px] w-auto translate-y-[2px]" />
      <span className="text-[18px] font-normal text-soot">Oman</span>
    </div>
  );
}

export default function Nav({ syncedAt, onRefresh, loading }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={cn('sticky top-0 z-40 transition-all', scrolled ? 'border-b border-hair bg-white/85 backdrop-blur-md' : 'bg-white')}>
      <div className="h-1 bg-grad" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-10">
        <a href="#top"><Lockup /></a>
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-mg transition hover:bg-off hover:text-soot">{label}</a>
          ))}
        </nav>
        <button onClick={onRefresh} className="group flex items-center gap-2 rounded-full border border-hair px-3 py-1.5 text-[11px] text-mg transition hover:border-red/40" title="Refresh from Google Sheets">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16a34a] opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
          </span>
          <span className="hidden font-mono sm:inline">{syncedAt ? `Synced ${new Date(syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Syncing'}</span>
          <RefreshCw className={cn('size-3.5 transition group-hover:text-red', loading && 'animate-spin')} />
        </button>
      </div>
    </header>
  );
}
