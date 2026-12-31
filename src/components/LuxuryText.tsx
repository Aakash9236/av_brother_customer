'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { LUXURY_EASE } from '@/lib/motion';

/**
 * Splits a display headline into space-separated tokens while preserving
 * non-breaking spaces (\u00A0) so paired phrases like "Autumn / Winter" stay together.
 */
function tokenizeHeadline(text: string): string[] {
  return text
    .trim()
    .split(/ +/)
    .filter(Boolean);
}

export interface AnimatedDisplayHeadingProps {
  text: string;
  /** Number of trailing tokens to accent with the subtle silk-gradient sheen (default 1) */
  accentTailCount?: number;
  className?: string;
}

/**
 * Editorial masked word-curtain reveal for hero display headlines.
 * Each token rises from behind an overflow mask with Playfair descender padding
 * and an optional subtle silk shimmer on the closing word(s).
 */
export function AnimatedDisplayHeading({
  text,
  accentTailCount = 1,
  className = '',
}: AnimatedDisplayHeadingProps) {
  const tokens = tokenizeHeadline(text);
  const accentStartIndex = Math.max(0, tokens.length - accentTailCount);

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, idx) => {
          const isAccent = accentTailCount > 0 && idx >= accentStartIndex;
          return (
            <React.Fragment key={`${token}-${idx}`}>
              <span className="inline-block align-bottom pb-[0.12em] -mb-[0.12em]">
                <motion.span
                  initial={false}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.04 + idx * 0.04,
                    ease: LUXURY_EASE,
                  }}
                  className={
                    isAccent ? 'inline-block text-brand-900' : 'inline-block'
                  }
                >
                  {token}
                </motion.span>
              </span>
              {idx < tokens.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
      </span>
    </h1>
  );
}

export interface AnimatedEditorialTextProps {
  text: string;
  className?: string;
  delay?: number;
}

/**
 * Smooth vertical settle for hero subheadings and editorial descriptions
 * without hiding content before hydration.
 */
export function AnimatedEditorialText({
  text,
  className = '',
  delay = 0.16,
}: AnimatedEditorialTextProps) {
  return (
    <motion.p
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {text}
    </motion.p>
  );
}

export interface AnimatedSectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  eyebrowClassName?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

/**
 * Scroll-accented editorial section header with animated hairline rule.
 * Always renders at full visibility in SSR HTML so headings never stay hidden
 * while JS bundles compile or hydrate.
 */
export function AnimatedSectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  eyebrowClassName = 'text-brand-600',
  titleClassName = 'font-display text-2xl font-semibold text-ink-primary sm:text-3xl',
  subtitleClassName = 'mt-1.5 text-sm text-ink-secondary',
}: AnimatedSectionHeadingProps) {
  const isCentered = align === 'center';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 'some' });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (revealed) return;
    if (inView) {
      setRevealed(true);
      return;
    }
    const checkPosition = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 1.05) {
        setRevealed(true);
      }
    };
    checkPosition();
    window.addEventListener('scroll', checkPosition, { passive: true });
    return () => window.removeEventListener('scroll', checkPosition);
  }, [inView, revealed]);

  return (
    <div
      ref={containerRef}
      className={isCentered ? 'text-center' : ''}
    >
      <div
        className={`inline-flex items-center gap-2.5 ${
          isCentered ? 'justify-center' : ''
        }`}
      >
        <motion.span
          initial={false}
          animate={revealed ? { scaleX: 1, opacity: 1 } : { scaleX: 0.55, opacity: 0.85 }}
          transition={{ duration: 0.4, delay: 0.05, ease: LUXURY_EASE }}
          aria-hidden="true"
          className="h-[1.5px] w-6 origin-left rounded-full bg-gradient-to-r from-peach-500 to-brand-400"
        />
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${eyebrowClassName}`}
        >
          {eyebrow}
        </span>
      </div>

      <div className="mt-1">
        <motion.h2
          initial={false}
          animate={revealed ? { y: 0, opacity: 1 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: LUXURY_EASE }}
          className={titleClassName}
        >
          {title}
        </motion.h2>
      </div>

      {subtitle && (
        <p className={subtitleClassName}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
