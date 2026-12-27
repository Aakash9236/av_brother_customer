'use client';

import { forwardRef, useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className = '', ...props }, ref) => {
    const autoId = useId();
    const inputId = id || autoId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-secondary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          className={`min-h-[44px] w-full rounded-xl border bg-surface-card px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 ${
            error
              ? 'border-peach-600 focus:border-peach-600 focus:ring-peach-300/40'
              : 'border-line-default focus:border-brand-500 focus:ring-brand-200/60'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-peach-600">{error}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';
