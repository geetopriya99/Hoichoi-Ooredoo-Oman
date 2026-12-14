import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const button = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-grad text-white shadow-sm hover:shadow-md hover:brightness-110',
        outline: 'border border-hair bg-white text-soot hover:border-red/40 hover:text-red',
        ghost: 'text-mg hover:bg-off hover:text-soot',
        whatsapp: 'bg-[#25D366] text-white hover:brightness-105',
      },
      size: { default: 'h-10 px-5', sm: 'h-8 px-3.5 text-xs', icon: 'size-9' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);
export function Button({ className, variant, size, asChild, href, ...p }) {
  const cls = cn(button({ variant, size }), className);
  return href ? <a className={cls} href={href} target="_blank" rel="noreferrer" {...p} /> : <button className={cls} {...p} />;
}
