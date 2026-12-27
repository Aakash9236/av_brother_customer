'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Heart, LogOut, MapPin, Package, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api';
import { LUXURY_EASE } from '@/lib/motion';

interface UserProfile {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const { data: user, isError } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await api.get<{ data: UserProfile }>('/users/me');
      return res.data.data;
    },
    retry: false,
  });

  if (isError) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <div className="av-glass-surface rounded-2xl border border-line-subtle p-10 shadow-atelier">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Client Portal</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary">Your Account</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Please sign in to view your orders, wishlist, and saved delivery addresses.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-block rounded-lg bg-brand-700 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="av-glass-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line-subtle p-6 shadow-xs sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Client Profile</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
            Welcome, {user?.name || 'Guest'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">{user?.email || user?.phone}</p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('av_access_token');
            router.push('/');
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-line-default bg-surface-card px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary transition-colors hover:border-peach-400 hover:text-ink-primary"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: '/account/orders',
            title: 'Orders',
            desc: 'Track shipments, cancel, or request returns.',
            icon: Package,
            badgeClass: 'bg-brand-100 text-brand-700',
          },
          {
            href: '/account/addresses',
            title: 'Addresses',
            desc: 'Manage your saved delivery locations.',
            icon: MapPin,
            badgeClass: 'bg-peach-100 text-peach-700',
          },
          {
            href: '/account/wishlist',
            title: 'Wishlist',
            desc: 'Your saved pieces and curated favorites.',
            icon: Heart,
            badgeClass: 'bg-peach-100 text-peach-700',
          },
          {
            href: '/checkout',
            title: 'Checkout',
            desc: 'Complete your current bag checkout.',
            icon: ShoppingBag,
            badgeClass: 'bg-brand-100 text-brand-700',
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.href}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: LUXURY_EASE }}
            >
              <Link
                href={card.href}
                className="group block h-full rounded-2xl border border-line-subtle bg-surface-card p-6 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-brand-400 hover:shadow-atelier"
              >
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.badgeClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold text-ink-primary group-hover:text-brand-700">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm text-ink-secondary">{card.desc}</p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
