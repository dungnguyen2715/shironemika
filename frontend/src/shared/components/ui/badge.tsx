import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-none px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase transition',
  {
    variants: {
      variant: {
        contrast: 'bg-[var(--bg-contrast)] text-[var(--text-contrast-accent)]',
        contrastLight: 'bg-[var(--bg-contrast)] text-[var(--text-contrast)]',
        accent: 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold',
        outline: 'border border-[var(--border-hairline)] text-[var(--text-muted)]',
        contrastOutline: 'border border-[var(--border-contrast)] text-[var(--text-contrast)]',
      },
    },
    defaultVariants: {
      variant: 'contrast',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
