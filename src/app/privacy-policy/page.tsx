export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="av-glass-surface rounded-2xl border border-line-subtle p-8 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Trust &amp; Governance</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">Privacy Policy</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-secondary">
          <p>
            AV Brothers collects only the contact, shipping, and preference information necessary to fulfill your orders,
            manage your client account, and deliver requested dispatch notifications.
          </p>
          <p>
            Payment card, netbanking, and UPI credentials are processed over encrypted Razorpay channels and are never
            stored on AV Brothers servers.
          </p>
        </div>
      </div>
    </div>
  );
}
