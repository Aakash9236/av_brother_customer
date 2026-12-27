'use client';

import Link from 'next/link';
import { Building2, Layers, MapPin, Phone, Ruler, ShieldCheck, UserCheck } from 'lucide-react';
import { useStoreProfile } from '@/lib/useStoreProfile';

export default function AboutPage() {
  const profile = useStoreProfile();

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 sm:py-20">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
          House of {profile.brandName}
        </p>
        <h1 className="font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
          Our Craft &amp; Leadership
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">{profile.tagline}</p>
      </div>

      {/* Leadership */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-line-subtle av-glass-surface p-6 shadow-xs transition-[border-color,box-shadow] hover:border-brand-300 hover:shadow-atelier">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            <UserCheck className="h-4 w-4 text-peach-500" /> CEO &amp; Founder
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink-primary">
            {profile.ceoName}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            Founder &amp; Chief Executive Officer leading {profile.brandName}’s vision of modern
            Indian luxury apparel and pan-India manufacturing excellence.
          </p>
        </div>

        <div className="rounded-2xl border border-line-subtle av-glass-surface p-6 shadow-xs transition-[border-color,box-shadow] hover:border-brand-300 hover:shadow-atelier">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            <UserCheck className="h-4 w-4 text-peach-500" /> Senior Manager
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink-primary">
            {profile.seniorManagerName}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            Senior Manager overseeing operations, wholesale &amp; retail partnerships, and client
            care across India.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-primary">
            <Phone className="h-3.5 w-3.5 text-brand-600" /> {profile.phonePrimary} ·{' '}
            {profile.phoneSecondary}
          </p>
        </div>
      </div>

      {/* Craft & Textile Standards */}
      <section className="rounded-2xl border border-line-subtle bg-gradient-to-br from-brand-50/75 via-surface-card to-peach-50/75 p-7 shadow-xs sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
          Atelier Benchmarks
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink-primary sm:text-3xl">
          Craft &amp; Textile Standards
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-brand-200/70 bg-surface-primary/80 p-5">
            <Layers className="h-5 w-5 text-brand-600" />
            <h3 className="mt-3 text-sm font-semibold text-ink-primary">Combed &amp; Loomed Fabrics</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              High-twist Supima jersey, breathable European linen-cotton blends, and colourfast reactive weaves tested for Indian humidity.
            </p>
          </div>
          <div className="rounded-xl border border-peach-200/80 bg-surface-primary/80 p-5">
            <Ruler className="h-5 w-5 text-peach-600" />
            <h3 className="mt-3 text-sm font-semibold text-ink-primary">Architectural Block Cuts</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Each silhouette is graded across XS to XXL on modern Indian torso proportions so drape, shoulder slope, and cuff tension hold true.
            </p>
          </div>
          <div className="rounded-xl border border-brand-200/70 bg-surface-primary/80 p-5">
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h3 className="mt-3 text-sm font-semibold text-ink-primary">36-Point Seam Inspection</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Every garment clears collar balance, French-seam stitch density, button lock, and pre-shrink steam finishing before boxing.
            </p>
          </div>
        </div>
      </section>

      {/* Addresses */}
      <div className="grid grid-cols-1 gap-6 border-t border-line-subtle pt-10 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            <Building2 className="h-4 w-4" /> Headquarters
          </div>
          <p className="text-sm font-medium text-ink-primary">{profile.hqTitle}</p>
          <p className="text-sm leading-relaxed text-ink-secondary">{profile.hqAddress}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            <MapPin className="h-4 w-4" /> Fulfillment Warehouse
          </div>
          <p className="text-sm font-medium text-ink-primary">{profile.warehouseTitle}</p>
          <p className="text-sm leading-relaxed text-ink-secondary">{profile.warehouseAddress}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/contact"
          className="inline-block rounded-lg bg-brand-700 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
        >
          Contact Our Team
        </Link>
        <Link
          href="/products"
          className="inline-block rounded-lg border border-line-default bg-surface-card px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-primary transition-colors hover:border-peach-400"
        >
          Explore Collection
        </Link>
      </div>
    </div>
  );
}
