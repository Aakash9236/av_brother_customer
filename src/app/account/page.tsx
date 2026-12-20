'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';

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
        <h1 className="font-display text-3xl text-ink-primary">Your Account</h1>
        <p className="mt-2 text-sm text-ink-secondary">Please sign in to view your orders, wishlist, and addresses.</p>
        <Link
          href="/auth/login"
          className="mt-6 inline-block rounded-md bg-brand-700 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-brand-900"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-center justify-between border-b border-line-subtle pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brand-500">Client Profile</p>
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
          className="rounded-md border border-line-default bg-white px-4 py-2 text-xs uppercase tracking-wider text-ink-secondary transition-colors hover:border-brand-700"
        >
          Sign Out
        </button>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: '/account/orders',
            title: 'Orders',
            desc: 'Track shipments, cancel, or request returns.',
          },
          {
            href: '/account/addresses',
            title: 'Addresses',
            desc: 'Manage your saved delivery locations.',
          },
          {
            href: '/account/wishlist',
            title: 'Wishlist',
            desc: 'Your saved pieces and curated favorites.',
          },
          {
            href: '/checkout',
            title: 'Checkout',
            desc: 'Complete your current order.',
          },
        ].map((card, idx) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05, ease: LUXURY_EASE }}
            whileHover={{ y: -3 }}
          >
            <Link
              href={card.href}
              className="block h-full rounded-xl border border-line-subtle bg-white p-6 shadow-xs transition-all hover:border-brand-700 hover:shadow-md"
            >
              <h2 className="font-display text-xl font-semibold text-ink-primary">{card.title}</h2>
              <p className="mt-2 text-sm text-ink-secondary">{card.desc}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
