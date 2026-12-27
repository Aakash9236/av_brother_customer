import React from 'react';
import { clsx } from 'clsx';

export interface AvLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark' | 'wordmark';
  theme?: 'dark' | 'light' | 'gold' | 'peach';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  subtitle?: string;
  animated?: boolean;
  className?: string;
}

const MARK_SIZES = {
  sm: 32,
  md: 40,
  lg: 54,
  xl: 78,
};

const TEXT_SIZES = {
  sm: 'text-[16px] tracking-[0.06em]',
  md: 'text-[19px] tracking-[0.07em]',
  lg: 'text-[23px] tracking-[0.08em]',
  xl: 'text-[28px] tracking-[0.1em]',
};

/**
 * Pixel-perfect VastraVita Brand Emblem:
 * Royal Navy (#01265A) tailored hat silhouette set over a Sky Mist (#E3F0FA) medallion,
 * enriched with subtle live halo breathing, silk gleam sweep, and levitation.
 */
export function VastraVitaBrandMark({
  size = 40,
  theme = 'dark',
  animated = true,
  className,
}: {
  size?: number;
  theme?: 'dark' | 'light' | 'gold' | 'peach';
  animated?: boolean;
  className?: string;
}) {
  const width = Math.round(size * 1.246);
  const isLightOnDark = theme === 'light' || theme === 'gold' || theme === 'peach';

  return (
    <span
      className={clsx(
        'group/vvmark relative inline-flex shrink-0 items-center justify-center',
        className,
      )}
      style={{ width, height: size }}
    >
      {/* Ambient Sky-Mist & Sunset-Peach live breathing halo */}
      {animated && (
        <span
          aria-hidden="true"
          className={clsx(
            'animate-vv-halo pointer-events-none absolute inset-[-3px] rounded-full blur-[6px]',
            isLightOnDark
              ? 'bg-gradient-to-tr from-[#9DC5E2]/45 via-[#E3F0FA]/30 to-[#F4AD8E]/40'
              : 'bg-gradient-to-tr from-[#9DC5E2]/50 via-[#E3F0FA]/40 to-[#F4AD8E]/35',
          )}
        />
      )}

      {/* Subtle circular silk-sheen sweep aligned over the emblem medallion */}
      {animated && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[88%] w-[70%] -translate-x-[48%] -translate-y-1/2 overflow-hidden rounded-full"
        >
          <span className="animate-vv-sheen block h-full w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
        </span>
      )}

      <svg
        width={width}
        height={size}
        viewBox="7 4 81 65"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative z-10 overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/vvmark:-rotate-2 group-hover/vvmark:scale-[1.04]"
      >
        {/* Soft Powder Blue Circular Medallion */}
        <circle cx="49.0" cy="36.5" r="29.35" fill="#E3F0FA" />

        {/* Deep Royal Navy Hat Silhouette with live subtle float */}
        <g className={animated ? 'animate-vv-hat' : undefined}>
          <path
            fill="#01265A"
            d="M 29.0 41.2 L 29.0 27.6 C 29.0 25.0, 31.6 23.5, 36.2 22.7 C 44.5 21.5, 57.5 21.6, 65.8 22.6 C 68.4 22.9, 69.8 23.6, 70.1 24.3 C 70.2 24.5, 69.4 24.6, 67.6 24.2 C 63.6 23.5, 57.8 23.5, 51.2 23.8 C 58.2 24.1, 63.8 24.6, 67.8 25.3 C 68.6 25.4, 68.4 25.8, 66.2 25.9 C 61.5 26.2, 56.0 26.3, 49.8 26.4 C 57.5 26.6, 63.8 26.9, 68.0 27.6 C 68.8 27.8, 68.6 28.4, 66.4 28.6 C 61.8 29.0, 56.0 29.2, 49.4 29.4 C 57.2 29.6, 63.6 30.0, 68.0 30.6 C 68.8 30.8, 68.6 31.5, 66.4 31.7 C 61.8 32.1, 55.8 32.3, 48.8 32.5 C 56.8 32.7, 63.6 33.2, 67.8 33.9 C 68.6 34.1, 68.4 34.7, 66.2 35.0 C 52.8 35.4, 41.2 36.9, 32.8 39.2 C 31.0 39.8, 30.0 40.5, 29.0 41.2 Z"
          />
          <path
            fill="#01265A"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 15.1 48.9 C 14.8 46.4, 18.4 43.9, 25.8 41.8 C 30.2 40.5, 34.5 39.6, 38.8 39.0 C 47.8 37.8, 60.5 37.0, 71.8 36.4 C 76.5 36.1, 80.8 35.0, 83.2 35.3 C 84.7 35.5, 84.7 37.1, 83.0 39.2 C 80.0 42.7, 73.5 45.9, 64.4 48.3 C 52.0 51.4, 36.8 53.3, 25.3 53.1 C 18.6 52.9, 15.4 51.3, 15.1 48.9 Z M 48.5 41.2 C 55.2 40.6, 63.5 40.4, 68.8 41.1 C 70.1 41.3, 70.3 42.0, 68.8 42.6 C 65.8 43.9, 61.5 45.0, 57.5 45.6 C 61.6 44.0, 65.0 42.7, 66.4 41.9 C 66.9 41.6, 66.5 41.3, 64.8 41.2 C 60.0 41.0, 54.0 41.3, 48.5 41.4 Z"
          />
          <path
            fill="#01265A"
            d="M 22.0 42.4 C 15.2 44.0, 11.2 46.2, 10.3 48.4 C 9.8 49.8, 10.6 51.1, 12.4 52.0 C 11.1 50.9, 10.9 49.7, 11.6 48.4 C 12.7 46.4, 16.4 44.4, 22.2 42.7 Z"
          />
        </g>
      </svg>
    </span>
  );
}

/**
 * Live animated Country & Heritage line ("Crafted in India · Heritage Since 2011")
 * with pulsing beacon ring and silk gradient text sweep.
 */
export function CountryHeritageBadge({
  label = 'Crafted in India · Est. 2011 Legacy',
  theme = 'dark',
  compact = false,
  className,
}: {
  label?: string;
  theme?: 'dark' | 'light';
  compact?: boolean;
  className?: string;
}) {
  const isLight = theme === 'light';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-2 whitespace-nowrap font-semibold uppercase',
        compact ? 'text-[9.5px] tracking-[0.2em]' : 'text-[10.5px] tracking-[0.22em]',
        className,
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
        <span
          className={clsx(
            'animate-vv-beacon-ring absolute inset-0 rounded-full',
            isLight ? 'bg-[#F4AD8E]' : 'bg-[#D66945]',
          )}
        />
        <span
          className={clsx(
            'relative h-1.5 w-1.5 rounded-full',
            isLight ? 'bg-[#F4AD8E]' : 'bg-[#D66945]',
          )}
        />
      </span>
      <span className={isLight ? 'animate-vv-country-light' : 'animate-vv-country-dark'}>
        {label}
      </span>
    </span>
  );
}

export function VastraVitaLogo({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  subtitle,
  animated = true,
  className,
}: AvLogoProps) {
  const isLight = theme === 'light' || theme === 'gold' || theme === 'peach';

  const staticWordmarkColor =
    theme === 'light'
      ? 'text-[#F6F3FC]'
      : theme === 'gold' || theme === 'peach'
        ? 'text-[#F4AD8E]'
        : 'text-[#01265A]';

  if (variant === 'mark') {
    return (
      <VastraVitaBrandMark
        size={MARK_SIZES[size]}
        theme={theme}
        animated={animated}
        className={className}
      />
    );
  }

  return (
    <div
      className={clsx(
        'group/vvlogo inline-flex shrink-0 select-none items-center whitespace-nowrap',
        variant === 'stacked' ? 'flex-col gap-2 text-center' : 'gap-2.5',
        className,
      )}
    >
      {variant !== 'wordmark' && (
        <VastraVitaBrandMark
          size={MARK_SIZES[size]}
          theme={theme}
          animated={animated}
          className="shrink-0"
        />
      )}
      <div className="flex flex-col leading-none">
        <span
          className={clsx(
            'whitespace-nowrap font-semibold',
            TEXT_SIZES[size],
            animated
              ? isLight
                ? 'animate-vv-wordmark-light'
                : 'animate-vv-wordmark-dark'
              : staticWordmarkColor,
          )}
          style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}
        >
          VastraVita
        </span>
        {subtitle && (
          <span className="mt-1">
            {animated ? (
              <CountryHeritageBadge
                label={subtitle}
                theme={isLight ? 'light' : 'dark'}
                compact
              />
            ) : (
              <span
                className={clsx(
                  'text-[9px] font-semibold uppercase tracking-[0.22em]',
                  isLight ? 'text-[#9DC5E2]' : 'text-[#2D5377]',
                )}
              >
                {subtitle}
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

export const AvBrandMark = VastraVitaBrandMark;
export const AvLogo = VastraVitaLogo;
