import * as React from 'react';
import { cn } from '@/src/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      default: 'bg-[var(--dock)] text-[var(--dock-ink)] shadow-sm hover:opacity-92',
      outline: 'border border-[var(--line-strong)] bg-[var(--panel-strong)] text-[var(--ink)] hover:bg-[var(--panel-solid)]',
      ghost: 'bg-transparent text-[var(--ink-2)] hover:bg-black/[0.05] hover:text-[var(--ink)] dark:hover:bg-white/[0.08]',
      secondary: 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      default: 'h-10 px-5 text-sm',
      sm: 'h-8 px-3.5 text-xs',
      lg: 'h-12 px-6 text-sm',
      icon: 'h-9 w-9 p-0',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
