import Link from 'next/link';

export default function FaqPage() {
  const faqs = [
    {
      q: 'How long does shipping take?',
      a: 'Ready-to-ship garments dispatch within 24–48 hours and arrive across serviceable Indian pincodes in 3–5 business days.',
    },
    {
      q: 'Is shipping complimentary?',
      a: 'Yes, complimentary pan-India shipping applies automatically on all orders above ₹999.',
    },
    {
      q: 'How do returns and size exchanges work?',
      a: 'Unworn pieces with original AV Brothers tags may be exchanged or returned within 7 days of delivery from your Order Detail page.',
    },
    {
      q: 'Is Cash on Delivery available?',
      a: 'Yes, Cash on Delivery (COD) is available on eligible orders up to ₹5,000 alongside instant UPI, Cards, and NetBanking via Razorpay.',
    },
    {
      q: 'How do I care for combed cotton, linen, and structured layers?',
      a: 'Wash on a gentle cold cycle inside-out, line dry away from harsh midday sun, and steam lightly on low heat.',
    },
  ];
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Client Concierge</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
        Frequently Asked Questions
      </h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Everything you need to know about sizing, delivery, garment care, and exchanges.
      </p>

      <div className="mt-8 space-y-3">
        {faqs.map((f, idx) => (
          <details
            key={f.q}
            open={idx === 0}
            className="group rounded-2xl border border-line-subtle bg-surface-card px-6 py-4 shadow-xs transition-colors open:border-brand-300"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-primary">
              <span>{f.q}</span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 av-glass-surface rounded-2xl border border-line-subtle p-6 text-sm text-ink-secondary shadow-xs">
        Need styling or sizing guidance?{' '}
        <Link href="/contact" className="font-semibold text-brand-700 underline hover:text-peach-600">
          Speak with our concierge team →
        </Link>
      </div>
    </div>
  );
}
