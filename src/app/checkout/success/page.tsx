'use client';

import { Suspense } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { BOUNCE_SPRING, LUXURY_EASE } from '@/lib/motion';

function CheckoutSuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber');

  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: LUXURY_EASE }}
        className="rounded-2xl border border-line-subtle av-glass-surface p-8 shadow-atelier sm:p-10"
      >
        <div className="relative mx-auto inline-flex items-center justify-center">
          <motion.span
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 1.85, opacity: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: LUXURY_EASE }}
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-peach-400"
          />
          <motion.div
            initial={{ scale: 0.5, rotate: -15 }}
            animate={{ scale: [0.5, 1.15, 1], rotate: 0 }}
            transition={BOUNCE_SPRING}
          >
            <CheckCircle2 className="h-14 w-14 text-brand-700" strokeWidth={1.4} />
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15, ease: LUXURY_EASE }}
          className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600"
        >
          Order Confirmed
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.22, ease: LUXURY_EASE }}
          className="mt-2 font-display text-3xl font-semibold text-ink-primary"
        >
          Thank You for Your Order
        </motion.h1>
        {orderNumber && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.28, ease: LUXURY_EASE }}
            className="mt-3 font-mono text-sm font-semibold text-ink-primary"
          >
            Order Reference: {orderNumber}
          </motion.p>
        )}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.34, ease: LUXURY_EASE }}
          className="mt-3 text-sm text-ink-secondary"
        >
          Your garments are being prepared at our atelier. You can track live fulfillment status from your account.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.4, ease: LUXURY_EASE }}
          className="mt-8 flex flex-wrap justify-center gap-4"
        >
          <Link
            href={orderNumber ? `/account/orders/${orderNumber}` : '/account/orders'}
            className="rounded-md bg-brand-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
          >
            View Order
          </Link>
          <Link
            href="/products"
            className="rounded-md border border-brand-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700 transition-colors hover:bg-brand-100"
          >
            Continue Shopping
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm">Loading confirmation...</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
