'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useToastStore } from '@/store/toast';
import { useStoreProfile } from '@/lib/useStoreProfile';
import { AvLogo } from '@/components/av-ui';

export function Footer() {
  const [email, setEmail] = useState('');
  const showToast = useToastStore((s) => s.show);
  const profile = useStoreProfile();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed to VastraVita private previews.', 'success');
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden border-t border-line-subtle bg-surface-inverse text-ink-inverse">
      {/* Subtle Powder Blue & Warm Sunset Peach Atmospheric Halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 z-0 h-64 w-64 rounded-full bg-[#9DC5E2]/[0.14] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 z-0 h-72 w-72 rounded-full bg-[#F4AD8E]/[0.16] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <AvLogo size="md" theme="light" subtitle="Crafted in India · Heritage Since 2011" />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-brand-200/85">
            {profile.tagline}
          </p>
          <form onSubmit={handleSubscribe} className="mt-5 flex max-w-sm">
            <input
              id="footer-newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Join our private list (email)"
              aria-label="Newsletter email"
              className="min-w-0 flex-1 rounded-l-lg border border-brand-600/80 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-brand-200/65 focus:border-peach-300 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-r-lg bg-peach-300 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-brand-900 transition-colors hover:bg-peach-200"
            >
              Join
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-300">Shop</h4>
          <ul className="mt-3 space-y-1.5 text-sm text-brand-100/90">
            <li>
              <Link href="/products?newArrival=true" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/products?featured=true" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Featured
              </Link>
            </li>
            <li>
              <Link href="/products?bestSeller=true" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Best Sellers
              </Link>
            </li>
            <li>
              <Link href="/products" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                All Garments
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-300">
            Client Care
          </h4>
          <ul className="mt-3 space-y-1.5 text-sm text-brand-100/90">
            <li>
              <Link href="/account/orders" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/returns-policy" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Returns &amp; Exchanges
              </Link>
            </li>
            <li>
              <Link href="/size-guide" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Size Guide
              </Link>
            </li>
            <li>
              <Link href="/faq" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/contact" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-peach-300">
            House of VastraVita
          </h4>
          <ul className="mt-3 space-y-1.5 text-sm text-brand-100/90">
            <li>
              <Link href="/about" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Our Craft
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-block py-0.5 transition-colors hover:text-peach-200">
                Terms of Service
              </Link>
            </li>
          </ul>
          <div className="mt-3 space-y-1 text-xs leading-relaxed text-brand-200/80">
            <p>
              CEO &amp; Founder: {profile.ceoName} · Senior Manager: {profile.seniorManagerName}
            </p>
            <p>
              {profile.phonePrimary} · {profile.phoneSecondary} · {profile.supportEmail}
            </p>
            <p className="text-[11px] text-brand-200/65">
              HQ: {profile.hqAddress}
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 px-4 py-4 text-center text-xs text-brand-200/75 sm:px-6">
        © {new Date().getFullYear()} VastraVita. Backed by parent apparel heritage since 2011 · India. All rights reserved.
      </div>
    </footer>
  );
}
