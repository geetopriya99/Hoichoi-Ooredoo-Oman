import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.classList.add('in'), io.disconnect()), { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

// eyebrow → gradient rule → title → body (the brief's vertical rhythm)
export function Section({ id, number, eyebrow, title, lede, aside, children, className }) {
  const ref = useReveal();
  return (
    <section id={id} ref={ref} className={cn('reveal mx-auto max-w-7xl px-5 py-20 md:px-10', className)}>
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="eyebrow flex items-center gap-3 text-red">
            {number && <span className="text-lg">{number}</span>}
            <span>{eyebrow}</span>
          </div>
          <div className="my-4 h-[3px] w-12 rounded-full bg-grad" />
          <h2 className="font-display text-3xl font-semibold tracking-tight text-soot md:text-[40px] md:leading-[1.1]">{title}</h2>
          {lede && <p className="mt-3 text-[15px] leading-relaxed text-mg">{lede}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-black/15 bg-off/60 px-6 py-14 text-center">
      {Icon && <div className="mb-4 grid size-12 place-items-center rounded-full bg-white text-red shadow-sm"><Icon className="size-5" /></div>}
      <p className="font-display text-lg font-semibold text-soot">{title}</p>
      <div className="mt-1 max-w-md text-sm text-lg">{children}</div>
    </div>
  );
}
