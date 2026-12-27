import React from 'react';
import { clsx } from 'clsx';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'brand';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-[#ECE7F6] text-[#4B5A6E] border-[#DCD3EF]',
  success: 'bg-[#E3EFF9] text-[#25425C] border-[#C5DFEF]',
  warning: 'bg-[#FCE6DA] text-[#9C3B22] border-[#F8CBB6]',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-[#F2F7FC] text-[#355B7A] border-[#C5DFEF]',
  brand: 'bg-[#FDFCFF] text-[#25425C] border-[#E3DCF2]',
};

export function Badge({
  children,
  variant = 'default',
  dot = false,
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
