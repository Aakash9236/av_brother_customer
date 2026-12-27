'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressBar() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null;
      if (!target || target.target === '_blank' || target.hasAttribute('download')) return;
      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:')) return;
      try {
        const dest = new URL(href, window.location.origin);
        if (dest.origin !== window.location.origin) return;
        if (dest.pathname !== window.location.pathname) {
          setNavigating(true);
        }
      } catch {
        // ignore invalid href
      }
    };

    document.addEventListener('click', onDocClick, true);
    return () => document.removeEventListener('click', onDocClick, true);
  }, []);

  useEffect(() => {
    if (!navigating) return;
    const timer = window.setTimeout(() => setNavigating(false), 8000);
    return () => window.clearTimeout(timer);
  }, [navigating]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#72A3C7] via-[#ECE7F6] to-[#EC8C67]"
      />
      {navigating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden bg-brand-100/80"
        >
          <motion.div
            initial={{ x: '-45%' }}
            animate={{ x: '115%' }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#25425C] via-[#9DC5E2] to-[#EC8C67]"
          />
        </div>
      )}
    </>
  );
}
