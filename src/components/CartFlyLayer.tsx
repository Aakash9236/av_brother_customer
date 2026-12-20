'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useCartFlyStore, LUXURY_EASE } from '@/lib/motion';

/**
 * Renders curved parabolic arc trajectories ("Moving in Arcs") when a customer
 * adds a garment to the bag, landing in #av-header-bag with a follow-through pulse.
 */
export function CartFlyLayer() {
  const { particles, removeParticle, pulseBag } = useCartFlyStore();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <AnimatePresence>
        {particles.map((p) => {
          const midX = (p.startX + p.endX) / 2 + (p.startX < p.endX ? -36 : 36);
          const arcPeakY = Math.min(p.startY, p.endY) - 110;

          return (
            <motion.div
              key={p.id}
              initial={{
                x: p.startX - 20,
                y: p.startY - 20,
                scale: 1,
                opacity: 0.95,
                rotate: -6,
              }}
              animate={{
                x: [p.startX - 20, midX - 20, p.endX - 16],
                y: [p.startY - 20, arcPeakY, p.endY - 16],
                scale: [1, 1.15, 0.35],
                opacity: [0.95, 1, 0.2],
                rotate: [-6, 8, 0],
              }}
              exit={{ opacity: 0, scale: 0.2 }}
              transition={{
                duration: 0.62,
                times: [0, 0.45, 1],
                ease: LUXURY_EASE,
              }}
              onAnimationComplete={() => {
                pulseBag();
                removeParticle(p.id);
              }}
              className="fixed left-0 top-0 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-[#C5A059] bg-[#0F0E0C] shadow-xl"
            >
              {p.imageUrl ? (
                <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <ShoppingBag className="h-4 w-4 text-[#C5A059]" />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
