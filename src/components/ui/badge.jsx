import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badge = cva('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap', {
  variants: {
    variant: {
      default: 'bg-soot text-white',
      grad: 'bg-grad text-white',
      red: 'bg-red text-white',
      velvet: 'bg-velvet text-white',
      outline: 'border border-hair text-mg bg-white',
      muted: 'bg-off text-mg',
      good: 'bg-[#e8f5ec] text-[#16794a]',
      warn: 'bg-[#fff4e0] text-[#94590a]',
      bad: 'bg-[#fdecee] text-red',
    },
  },
  defaultVariants: { variant: 'default' },
});
export const Badge = ({ className, variant, ...p }) => <span className={cn(badge({ variant }), className)} {...p} />;
