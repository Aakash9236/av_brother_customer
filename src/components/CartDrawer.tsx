'use client';

import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ERROR_SHAKE, LUXURY_EASE, LUXURY_SPRING, SNAPPY_SPRING } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { formatINR } from '@/lib/api';
import { PriceBreakdownCard } from '@/components/PriceBreakdownCard';

const FREE_SHIPPING_THRESHOLD = 99900; // ₹999

export function CartDrawer() {
  const { cart, isOpen, closeDrawer, updateQuantity, removeItem, applyCoupon, removeCoupon, isLoading } =
    useCartStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponShakeKey, setCouponShakeKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeDrawer]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setCouponError(msg || 'Invalid coupon code');
      setCouponShakeKey((k) => k + 1);
    }
  };

  const freeShippingThreshold = cart?.freeShippingThresholdPaise ?? FREE_SHIPPING_THRESHOLD;
  const afterDiscount = Math.max(0, (cart?.subtotalPaise ?? 0) - (cart?.discountPaise ?? 0));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - afterDiscount);
  const progressPct = Math.min(100, Math.round((afterDiscount / Math.max(1, freeShippingThreshold)) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Staging the Focus */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#122030]/45 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={LUXURY_SPRING}
            className="relative z-10 flex h-full w-full max-w-md flex-col rounded-l-2xl border-l border-line-subtle bg-surface-primary shadow-atelier"
          >
            <div className="flex items-center justify-between border-b border-line-subtle bg-surface-card/75 px-6 py-4 backdrop-blur-sm">
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Your Bag ({cart?.itemCount ?? 0})
              </h2>
              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={SNAPPY_SPRING}
                onClick={closeDrawer}
                aria-label="Close Cart"
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-brand-100/70 hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {cart && cart.items.length > 0 && (
              <div className="border-b border-line-subtle bg-gradient-to-r from-brand-50/90 via-surface-secondary/75 to-peach-50/80 px-6 py-3">
                <p className="text-[11px] font-medium text-brand-700">
                  {remainingForFreeShipping === 0
                    ? 'You have unlocked complimentary Pan-India shipping!'
                    : `Add ${formatINR(remainingForFreeShipping)} more for complimentary shipping`}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line-subtle">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.45, ease: LUXURY_EASE }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-400 via-brand-600 to-peach-400"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {!cart || cart.items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <ShoppingBag className="h-12 w-12 text-ink-muted" strokeWidth={1.2} />
                  <p className="mt-4 font-display text-lg text-ink-primary">Your bag is empty</p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Explore our latest collections to find your fit.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="mt-6 rounded-md bg-brand-700 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse transition-colors hover:bg-brand-800"
                  >
                    Shop Collection
                  </Link>
                </motion.div>
              ) : (
                <div className="space-y-3.5">
                  <AnimatePresence initial={false}>
                    {cart.items.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 28, height: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.04, 0.2),
                          ease: LUXURY_EASE,
                        }}
                        className="flex gap-4 overflow-hidden rounded-2xl border border-line-subtle bg-surface-card p-3 shadow-xs"
                      >
                        <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.productTitle} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-ink-muted">AV</div>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex justify-between gap-2">
                              <Link
                                href={`/products/${item.productSlug}`}
                                onClick={closeDrawer}
                                className="text-sm font-medium text-ink-primary hover:underline"
                              >
                                {item.productTitle}
                              </Link>
                              <motion.button
                                whileTap={{ scale: 0.85 }}
                                onClick={() => removeItem(item.id)}
                                disabled={isLoading}
                                aria-label="Remove item"
                                className="rounded p-1 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </motion.button>
                            </div>
                            <p className="mt-0.5 text-xs text-ink-secondary">{item.variantTitle}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center rounded-md border border-line-default bg-surface-primary">
                              <motion.button
                                whileTap={{ scaleX: 1.1, scaleY: 0.88 }}
                                transition={SNAPPY_SPRING}
                                onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                                disabled={isLoading || item.quantity <= 1}
                                aria-label="Decrease quantity"
                                className="px-2 py-1 text-ink-secondary disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </motion.button>
                              <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                              <motion.button
                                whileTap={{ scaleX: 1.1, scaleY: 0.88 }}
                                transition={SNAPPY_SPRING}
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={isLoading || item.quantity >= item.quantityAvailable}
                                aria-label="Increase quantity"
                                className="px-2 py-1 text-ink-secondary disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </motion.button>
                            </div>
                            <span className="text-sm font-medium text-ink-primary">{formatINR(item.totalPaise)}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {cart && cart.items.length > 0 && (
              <div className="border-t border-line-subtle bg-surface-secondary p-6">
                {cart.couponCode ? (
                  <motion.div
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={SNAPPY_SPRING}
                    className="mb-4 flex items-center justify-between rounded-xl border border-brand-200 bg-brand-100 px-3 py-2 text-xs"
                  >
                    <span>
                      Coupon <strong>{cart.couponCode}</strong> applied
                    </span>
                    <button onClick={removeCoupon} className="text-peach-600 underline">
                      Remove
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="mb-4">
                    <motion.div
                      key={couponShakeKey}
                      animate={couponShakeKey > 0 ? ERROR_SHAKE : undefined}
                      className="flex gap-2"
                    >
                      <input
                        id="drawer-coupon-input"
                        name="couponCode"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon code (e.g. WELCOME10)"
                        aria-label="Coupon code"
                        className="flex-1 rounded-lg border border-line-default bg-surface-card px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                      />
                      <motion.button
                        whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
                        transition={SNAPPY_SPRING}
                        type="submit"
                        disabled={isLoading || !couponInput.trim()}
                        className="rounded-lg bg-brand-700 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-brand-900 disabled:opacity-50"
                      >
                        Apply
                      </motion.button>
                    </motion.div>
                    {couponError && <p className="mt-1 text-xs text-peach-600">{couponError}</p>}
                  </form>
                )}

                <PriceBreakdownCard cart={cart} compact />

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="rounded-xl border border-brand-700 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 transition-colors hover:bg-brand-100"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="rounded-xl bg-brand-700 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink-inverse transition-colors hover:bg-brand-900"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
