'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, Tag, Truck, X } from 'lucide-react';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { useToastStore } from '@/store/toast';
import { formatINR } from '@/lib/api';
import { PriceBreakdownCard } from '@/components/PriceBreakdownCard';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, applyCoupon, removeCoupon, isLoading } = useCartStore();
  const showToast = useToastStore((s) => s.show);
  const [couponInput, setCouponInput] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponBusy(true);
    try {
      await applyCoupon(code);
      setCouponInput('');
      showToast(`Code ${code} applied`, 'success');
    } catch {
      showToast('Coupon could not be applied or requirements not met', 'error');
    } finally {
      setCouponBusy(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <div className="av-glass-surface rounded-2xl border border-line-subtle p-10 shadow-xs">
          <ShoppingBag className="mx-auto h-12 w-12 text-brand-600" strokeWidth={1.3} />
          <h1 className="mt-4 font-display text-3xl font-semibold text-ink-primary">Your Bag is Empty</h1>
          <p className="mt-2 text-sm text-ink-secondary">Discover tailored essentials crafted for modern living.</p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-brand-700 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const freeShippingThreshold = cart.freeShippingThresholdPaise ?? 99900;
  const netSubtotal = Math.max(0, cart.subtotalPaise - cart.discountPaise);
  const shippingPct = Math.min(100, Math.round((netSubtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - netSubtotal);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Atelier Bag</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
            Shopping Bag ({cart.itemCount})
          </h1>
        </div>
        <Link href="/products" className="text-xs font-medium text-brand-700 underline hover:text-peach-600">
          Continue Browsing →
        </Link>
      </div>

      {/* Complimentary Shipping Progress Bar */}
      <div className="mt-6 rounded-2xl border border-line-subtle bg-gradient-to-r from-brand-50/80 via-surface-card to-peach-50/80 p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-ink-primary">
            <Truck className="h-4 w-4 text-brand-600" />
            {remainingForFreeShipping === 0 ? (
              <span>You have unlocked complimentary pan-India shipping.</span>
            ) : (
              <span>
                Add <strong className="text-peach-700">{formatINR(remainingForFreeShipping)}</strong> more for
                complimentary pan-India shipping.
              </span>
            )}
          </span>
          <span className="font-mono text-[11px] font-semibold text-brand-700">{shippingPct}%</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-peach-500 transition-[width] duration-500"
            style={{ width: `${shippingPct}%` }}
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04, ease: LUXURY_EASE }}
              className="flex gap-5 rounded-2xl border border-line-subtle bg-surface-card p-4 shadow-xs"
            >
              <div className="h-28 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.productTitle} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between">
                  <div>
                    <Link href={`/products/${item.productSlug}`} className="font-medium text-ink-primary hover:underline">
                      {item.productTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-secondary">{item.variantTitle} · SKU: {item.sku}</p>
                  </div>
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
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-md border border-line-default bg-surface-primary">
                    <motion.button
                      whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
                      transition={SNAPPY_SPRING}
                      onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                      disabled={isLoading || item.quantity <= 1}
                      className="px-2.5 py-1.5 disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </motion.button>
                    <span className="px-3 text-xs font-medium">{item.quantity}</span>
                    <motion.button
                      whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
                      transition={SNAPPY_SPRING}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={isLoading || item.quantity >= item.quantityAvailable}
                      className="px-2.5 py-1.5 disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </motion.button>
                  </div>
                  <span className="font-semibold text-ink-primary">{formatINR(item.totalPaise)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-line-subtle av-glass-surface p-6 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-primary">Price Details</h2>
            <div className="mt-4">
              <PriceBreakdownCard cart={cart} />
            </div>

            {/* Coupon Code */}
            <div className="mt-5 border-t border-line-subtle pt-4">
              {cart.couponCode ? (
                <div className="flex items-center justify-between rounded-lg border border-peach-300 bg-peach-50/80 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-900">
                    <Tag className="h-3.5 w-3.5 text-peach-600" /> {cart.couponCode} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCoupon()}
                    disabled={isLoading}
                    aria-label="Remove coupon"
                    className="rounded p-0.5 text-ink-secondary hover:text-red-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    aria-label="Promo code"
                    className="flex-1 rounded-lg border border-line-default bg-surface-primary px-3 py-2 text-xs uppercase placeholder:normal-case focus:border-brand-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={couponBusy || isLoading || !couponInput.trim()}
                    className="rounded-lg border border-brand-700 bg-brand-700 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-900 disabled:opacity-45"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            <Link
              href="/checkout"
              className="mt-6 block w-full rounded-lg bg-brand-700 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
