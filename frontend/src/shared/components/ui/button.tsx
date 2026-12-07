import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-xs font-semibold tracking-[0.14em] uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'border border-[var(--border-strong)] bg-[var(--bg-contrast)] text-[var(--text-contrast)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]',
        accent:
          'border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-bold hover:opacity-90',
        outline:
          'border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-main)] hover:bg-[var(--accent-surface)]',
        contrastOutline:
          'border border-[var(--border-contrast)] bg-transparent text-[var(--text-contrast)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]',
        secondary:
          'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--accent-surface)]',
        ghost:
          'text-[var(--text-muted)] hover:bg-[var(--accent-surface)] hover:text-[var(--text-main)]',
        destructive:
          'border border-[var(--border-strong)] bg-[var(--bg-contrast)] text-[var(--text-contrast-accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]',
        link: 'text-[var(--text-main)] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-5 py-2.5',
        sm: 'h-8 px-3 py-1.5 text-[11px]',
        lg: 'h-11 px-6 py-3',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
