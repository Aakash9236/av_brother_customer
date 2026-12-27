'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AvBrandMark } from './AvLogo';

export interface SplashScreenProps {
  /** Session storage key so splash plays once per browser session */
  storageKey?: string;
  /** Minimum display duration in ms */
  durationMs?: number;
  subtitle?: string;
  forceShow?: boolean;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Animated splash screen for AV Brothers Storefront in
 * Soft Lavender White · Powder Blue · Warm Sunset Peach.
 */
export function SplashScreen({
  storageKey = 'av_brothers_splash_seen',
  durationMs = 750,
  subtitle = 'ARCHITECTURAL APPAREL · EST. INDIA',
  forceShow = false,
}: SplashScreenProps) {
  const [visible, setVisible] = useState(false);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const alreadySeen = sessionStorage.getItem(storageKey);
    if (alreadySeen && !forceShow && !hasTriggeredRef.current) return;

    hasTriggeredRef.current = true;
    setVisible(true);
    sessionStorage.setItem(storageKey, '1');

    const hideTimer = setTimeout(() => setVisible(false), durationMs);
    return () => clearTimeout(hideTimer);
  }, [durationMs, forceShow, storageKey]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading AV Brothers"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.32, ease: LUXURY_EASE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#F6F3FC] text-[#172230]"
        >
          {/* Ambient Powder Blue & Warm Sunset Peach silk halos */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 32% 40%, rgba(157,197,226,0.45) 0%, rgba(246,243,252,0) 56%), radial-gradient(circle at 68% 58%, rgba(244,173,142,0.38) 0%, rgba(246,243,252,0) 58%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.82, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.4, ease: LUXURY_EASE }}
              className="rounded-2xl border border-[#E3DCF2] bg-[#FDFCFF]/90 p-4 shadow-atelier backdrop-blur-md"
            >
              <AvBrandMark size={64} theme="dark" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.08, ease: LUXURY_EASE }}
              className="mt-5 text-2xl font-semibold uppercase tracking-[0.34em] text-[#172230] sm:text-3xl"
              style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}
            >
              AV BROTHERS
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9C3B22]"
            >
              {subtitle}
            </motion.p>

            <div className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-[#E3DCF2]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: durationMs / 1000, ease: LUXURY_EASE }}
                className="h-full rounded-full bg-gradient-to-r from-[#72A3C7] via-[#9DC5E2] to-[#EC8C67]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
