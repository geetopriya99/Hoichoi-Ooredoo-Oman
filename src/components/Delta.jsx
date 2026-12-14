import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Delta({ value, className, suffix }) {
  if (value == null || !isFinite(value)) return <span className={cn('text-xs text-lg', className)}>New</span>;
  const up = value > 0.5, down = value < -0.5;
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-semibold', up ? 'text-[#16794a]' : down ? 'text-red' : 'text-lg', className)}>
      <Icon className="size-3.5" aria-hidden />
      {Math.abs(value).toFixed(0)}%{suffix && <span className="ml-1 font-normal text-lg">{suffix}</span>}
    </span>
  );
}
