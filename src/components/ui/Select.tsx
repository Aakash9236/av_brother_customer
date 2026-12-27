'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { LUXURY_EASE } from '@/lib/motion';

export interface SelectOption {
  value: string;
  label: string;
  swatchHex?: string | null;
}

export interface LuxurySelectProps {
  id?: string;
  name?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  panelAlign?: 'left' | 'right';
  highlightActive?: boolean;
  className?: string;
}

export function LuxurySelect({
  id,
  name,
  label,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  panelAlign = 'left',
  highlightActive = true,
  className = '',
}: LuxurySelectProps) {
  const [open, setOpen] = useState(false);
  const autoId = useId();
  const controlId = id || autoId;
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activeOpt = options.find((o) => o.value === value);
  const isFiltered = highlightActive && Boolean(value);

  return (
    <div ref={wrapRef} className={`relative ${open ? 'z-40' : 'z-10'} ${className}`}>
      {label && (
        <label
          htmlFor={controlId}
          className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
        >
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={value} />}
      <button
        id={controlId}
        type="button"
        aria-label={ariaLabel || label || placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-[border-color,background-color,box-shadow] ${
          open
            ? 'border-brand-600 bg-surface-card text-brand-900 shadow-powderGlow ring-2 ring-brand-200/60'
            : isFiltered
              ? 'border-brand-500/80 bg-brand-50/90 text-brand-900 shadow-xs'
              : 'border-line-default bg-[#FDFCFF] text-ink-primary hover:border-peach-400'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {activeOpt?.swatchHex && (
            <span
              className="h-3 w-3 shrink-0 rounded-full border border-ink-primary/20"
              style={{ backgroundColor: activeOpt.swatchHex }}
            />
          )}
          <span className="truncate">{activeOpt?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200 ${
            open ? 'rotate-180 text-brand-700' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            role="listbox"
            aria-labelledby={controlId}
            className={`absolute top-full mt-1.5 min-w-full w-max max-w-[280px] overflow-hidden rounded-2xl border border-line-subtle bg-[#FDFCFF]/95 p-1.5 shadow-atelier backdrop-blur-md ${
              panelAlign === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            {label && (
              <div className="mb-1 border-b border-line-subtle/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                {label}
              </div>
            )}
            <div className="av-scrollbar max-h-64 space-y-0.5 overflow-y-auto pr-0.5">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-brand-50 font-semibold text-brand-900'
                        : 'text-ink-primary hover:bg-peach-50/90 hover:text-brand-900'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {opt.swatchHex && (
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-ink-primary/20"
                          style={{ backgroundColor: opt.swatchHex }}
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-peach-600" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
