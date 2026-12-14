import { cn } from '../../lib/utils';

// Controlled shadcn-style segmented tabs
export function Tabs({ value, onChange, items, className }) {
  return (
    <div role="tablist" className={cn('inline-flex flex-wrap items-center gap-1 rounded-full bg-off p-1', className)}>
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
            value === it.value ? 'bg-white text-soot shadow-sm' : 'text-lg hover:text-soot'
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
