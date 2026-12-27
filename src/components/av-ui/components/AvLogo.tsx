import React from 'react';
import { clsx } from 'clsx';

export interface AvLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark' | 'wordmark';
  theme?: 'dark' | 'light' | 'gold' | 'peach';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  subtitle?: string;
  className?: string;
}

const MARK_SIZES = {
  sm: 26,
  md: 34,
  lg: 44,
  xl: 68,
};

const TEXT_SIZES = {
  sm: 'text-[13px] tracking-[0.2em]',
  md: 'text-[15px] tracking-[0.22em]',
  lg: 'text-[19px] tracking-[0.26em]',
  xl: 'text-[23px] tracking-[0.3em]',
};

/**
 * AV Brothers v4 — Geometric Monolith sculpted in Midnight Powder Slate,
 * Soft Lavender White, Powder Blue, and Warm Sunset Peach.
 */
export function AvBrandMark({
  size = 34,
  theme = 'dark',
  className,
}: {
  size?: number;
  theme?: 'dark' | 'light' | 'gold' | 'peach';
  className?: string;
}) {
  const isLightOnDark = theme === 'light' || theme === 'gold' || theme === 'peach';
  const primary = isLightOnDark ? '#F6F3FC' : '#172230';
  const crossbar = theme === 'dark' ? '#9DC5E2' : '#9DC5E2';
  const accentV = isLightOnDark ? '#F4AD8E' : '#D66945';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Solid 'A' Left & Apex Pillar */}
      <path d="M8 50L24.5 12H30.5L40 34.5H33.5L27.5 19.5L15 50H8Z" fill={primary} />
      {/* Powder Blue Crossbar */}
      <path d="M18.5 36.5H29.5L27.8 41H16.8L18.5 36.5Z" fill={crossbar} />
      {/* Interlocking Sunset Peach 'V' Counter-Pillar */}
      <path d="M27.5 29.5H34L40.5 44.5L50.5 12H57L43.5 52H37.5L27.5 29.5Z" fill={accentV} />
    </svg>
  );
}

export function AvLogo({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  subtitle,
  className,
}: AvLogoProps) {
  const textColor =
    theme === 'light'
      ? 'text-[#F6F3FC]'
      : theme === 'gold' || theme === 'peach'
        ? 'text-[#F4AD8E]'
        : 'text-[#172230]';

  const subColor =
    theme === 'light' ? 'text-[#9DC5E2]' : 'text-[#4B799E]';

  if (variant === 'mark') {
    return <AvBrandMark size={MARK_SIZES[size]} theme={theme} className={className} />;
  }

  return (
    <div
      className={clsx(
        'inline-flex shrink-0 select-none items-center whitespace-nowrap',
        variant === 'stacked' ? 'flex-col gap-2.5 text-center' : 'gap-2.5',
        className,
      )}
    >
      {variant !== 'wordmark' && (
        <AvBrandMark size={MARK_SIZES[size]} theme={theme} className="shrink-0" />
      )}
      <div className="flex flex-col leading-none">
        <span
          className={clsx(
            'whitespace-nowrap font-semibold uppercase',
            TEXT_SIZES[size],
            textColor,
          )}
          style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}
        >
          AV BROTHERS
        </span>
        {subtitle && (
          <span
            className={clsx(
              'mt-1.5 text-[9px] font-medium uppercase tracking-[0.32em]',
              subColor,
            )}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
