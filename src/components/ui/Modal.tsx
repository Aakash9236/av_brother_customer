'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Dialog'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Staging the Focus: twilight slate backdrop with subtle frosted blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: LUXURY_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-[#122030]/45 backdrop-blur-[4px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={SNAPPY_SPRING}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-line-subtle bg-surface-primary p-6 shadow-atelier`}
          >
            <div className="flex items-center justify-between border-b border-line-subtle pb-4">
              {title && <h2 className="font-display text-xl font-semibold text-ink-primary">{title}</h2>}
              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={SNAPPY_SPRING}
                onClick={onClose}
                aria-label="Close dialog"
                className="ml-auto rounded-lg p-1.5 text-ink-secondary hover:bg-brand-100/70 hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>
            <div className="mt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
