'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function ResetPasswordContent() {
  const params = useSearchParams();
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);

  const [email, setEmail] = useState(params.get('email') || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, otp, newPassword });
      showToast('Password updated. Please sign in.', 'success');
      router.push('/auth/login');
    } catch {
      setError('Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="av-glass-surface rounded-2xl border border-line-subtle p-8 shadow-atelier">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Verification</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">Set New Password</h1>
        {error && <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="6-Digit OTP" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} />
          <Input
            label="New Password"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
