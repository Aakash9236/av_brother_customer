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
 * Animated splash screen for AV Brothers (shared across Customer Storefront & Admin).
 * Plays once per session with pose-to-pose crest reveal & smooth exit fade.
 */
export function SplashScreen({
  storageKey = 'av_brothers_splash_seen',
  durationMs = 1250,
  subtitle = 'ARCHITECTURAL APPAREL · EST. INDIA',
  forceShow = false,
}: SplashScreenProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const alreadySeen = sessionStorage.getItem(storageKey);
    if (alreadySeen && !forceShow && !hasTriggeredRef.current) return;

    hasTriggeredRef.current = true;
    setVisible(true);
    sessionStorage.setItem(storageKey, '1');

    const exitTimer = setTimeout(() => setExiting(true), Math.max(400, durationMs - 300));
    const hideTimer = setTimeout(() => setVisible(false), durationMs);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [durationMs, forceShow, storageKey]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading AV Brothers"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: LUXURY_EASE }}
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0F0E0C] text-[#FAF8F4] ${
            exiting ? 'pointer-events-none' : ''
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.32, scale: 1 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(197,160,89,0.24) 0%, rgba(15,14,12,0) 60%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.78, y: 10 }}
              animate={{ opacity: 1, scale: [0.78, 1.04, 1], y: 0 }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
            >
              <AvBrandMark size={72} theme="gold" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-6 text-2xl font-semibold uppercase tracking-[0.34em] text-[#FAF8F4] sm:text-3xl"
              style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}
            >
              AV BROTHERS
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.24, ease: LUXURY_EASE }}
              className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#C5A059]"
            >
              {subtitle}
            </motion.p>

            <div className="mt-8 h-[1.5px] w-44 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: exiting ? '100%' : '88%' }}
                transition={{ duration: Math.max(0.45, (durationMs - 250) / 1000), ease: LUXURY_EASE }}
                className="h-full rounded-full bg-[#C5A059]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
