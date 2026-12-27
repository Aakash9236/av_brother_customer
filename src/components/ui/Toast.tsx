'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '@/store/toast';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-[60] flex max-w-sm flex-col gap-2 sm:right-5 lg:bottom-5"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 24, y: 20, scale: 0.94 }}
            animate={
              t.type === 'error'
                ? {
                    opacity: 1,
                    x: [14, -7, 7, -4, 3, 0],
                    y: [12, -2, 0],
                    scale: 1,
                  }
                : t.type === 'success'
                  ? {
                      opacity: 1,
                      x: [18, 0],
                      y: [16, -4, 0],
                      scale: [0.92, 1.03, 1],
                    }
                  : {
                      opacity: 1,
                      x: [16, 0],
                      y: [14, -3, 0],
                      scale: 1,
                    }
            }
            exit={{ opacity: 0, x: 24, scale: 0.94 }}
            transition={{ duration: 0.34, ease: LUXURY_EASE }}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-atelier backdrop-blur-md ${
              t.type === 'success'
                ? 'border-brand-300/40 bg-brand-900/95 text-ink-inverse'
                : t.type === 'error'
                  ? 'border-peach-400 bg-red-900/95 text-white'
                  : 'border-brand-200 bg-surface-card/95 text-ink-primary'
            }`}
          >
            {t.type === 'success' && (
              <motion.span
                initial={{ scale: 0.5, rotate: -20 }}
                animate={{ scale: [0.5, 1.25, 1], rotate: 0 }}
                transition={SNAPPY_SPRING}
              >
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-peach-300" />
              </motion.span>
            )}
            {t.type === 'error' && <AlertCircle className="h-4 w-4 flex-shrink-0 text-peach-200" />}
            {t.type === 'info' && <Info className="h-4 w-4 flex-shrink-0 text-brand-600" />}
            <span className="flex-1">{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
