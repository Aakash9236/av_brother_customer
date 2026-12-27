export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="av-glass-surface rounded-2xl border border-line-subtle p-8 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Storefront Policies</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">Terms of Service</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-secondary">
          <p>
            All garment prices are displayed in Indian Rupees (INR) inclusive of applicable GST taxes. Promotional codes
            and complimentary pan-India delivery above ₹999 apply automatically at bag calculation.
          </p>
          <p>
            Orders remain subject to real-time atelier inventory verification and payment gateway confirmation prior to
            dispatch.
          </p>
        </div>
      </div>
    </div>
  );
}
