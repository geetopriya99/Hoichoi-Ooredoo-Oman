import { cn } from '../../lib/utils';

// shadcn-style Card with the hoichoi 4px gradient top rule as its signature
export function Card({ className, accent = true, children, ...p }) {
  return (
    <div className={cn('relative overflow-hidden rounded-md border border-hair bg-white', className)} {...p}>
      {accent && <div className="absolute inset-x-0 top-0 h-1 bg-grad" />}
      {children}
    </div>
  );
}
export const CardHeader = ({ className, ...p }) => <div className={cn('flex flex-col gap-1.5 p-6 pb-3', className)} {...p} />;
export const CardTitle = ({ className, ...p }) => <h3 className={cn('font-display text-lg font-semibold text-soot', className)} {...p} />;
export const CardDescription = ({ className, ...p }) => <p className={cn('text-sm text-lg', className)} {...p} />;
export const CardContent = ({ className, ...p }) => <div className={cn('p-6 pt-0', className)} {...p} />;
