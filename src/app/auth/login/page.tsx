'use client';

import { Suspense, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { ERROR_SHAKE, LUXURY_EASE } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fetchCart = useCartStore((s) => s.fetchCart);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const rawNext = searchParams.get('next');
  const nextPath = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/account';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<{ data: { accessToken: string } }>('/auth/login', { email, password });
      localStorage.setItem('av_access_token', res.data.data.accessToken);
      const guestSessionId = localStorage.getItem('av_guest_session');
      if (guestSessionId) {
        await api.post('/cart/merge', { guestSessionId }).catch(() => {});
      }
      await fetchCart();
      router.push(nextPath);
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: LUXURY_EASE }}
        className="rounded-2xl border border-line-subtle av-glass-surface p-8 shadow-atelier"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">AV Brothers Client</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">Sign In</h1>
        <p className="mt-2 text-sm text-ink-secondary">Access your AV Brothers account and orders.</p>

        {error && (
          <motion.div
            key={error}
            animate={ERROR_SHAKE}
            className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="text-right">
            <Link href="/auth/forgot-password" className="text-xs font-medium text-brand-600 underline">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-secondary">
          New to AV Brothers?{' '}
          <Link href="/auth/register" className="font-medium text-brand-600 underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-6 py-20 text-center text-sm text-ink-secondary">Loading sign-in...</div>}>
      <LoginContent />
    </Suspense>
  );
}
