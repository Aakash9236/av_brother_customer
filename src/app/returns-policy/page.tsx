import Link from 'next/link';

export default function ReturnsPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="av-glass-surface rounded-2xl border border-line-subtle p-8 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Client Care</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
          Returns &amp; Exchanges Policy
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-secondary">
          <p>
            Unworn, unwashed garments with original AV Brothers swing tags and hygiene seals intact may be returned or
            exchanged within 7 days of delivery.
          </p>
          <p>
            Size exchanges are prioritised via doorstep pickup across serviceable Indian pincodes. Refunds are credited back
            to your original payment method within 5–7 business days once the returned piece clears atelier inspection.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-line-subtle pt-6">
          <Link
            href="/account/orders"
            className="rounded-lg bg-brand-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-900"
          >
            Manage Your Orders
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-line-default bg-surface-card px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-primary transition-colors hover:border-peach-400"
          >
            Concierge Support
          </Link>
        </div>
      </div>
    </div>
  );
}
