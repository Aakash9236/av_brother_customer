'use client';

import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { SNAPPY_SPRING } from '@/lib/motion';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children?: React.ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-brand-700 text-ink-inverse hover:bg-brand-900 shadow-powderGlow',
  secondary: 'bg-peach-300 text-brand-900 hover:bg-peach-200 border border-peach-400/50 shadow-peachGlow',
  outline: 'border border-brand-500/60 text-brand-700 bg-surface-card/80 hover:bg-brand-50 hover:border-brand-700',
  ghost: 'text-ink-primary hover:bg-surface-secondary',
  danger: 'bg-red-700 text-white hover:bg-red-800 shadow-xs',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-[11px] min-h-[36px]',
  md: 'px-6 py-3 text-xs min-h-[44px]',
  lg: 'px-8 py-4 text-xs min-h-[48px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, disabled, className = '', children, ...props }, ref) => {
    const isDisabled = Boolean(disabled || loading);

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        whileHover={isDisabled ? undefined : { y: -1.5 }}
        whileTap={isDisabled ? undefined : { scaleX: 1.03, scaleY: 0.94 }}
        transition={SNAPPY_SPRING}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </motion.button>
    );
  },
);
Button.displayName = 'Button';
