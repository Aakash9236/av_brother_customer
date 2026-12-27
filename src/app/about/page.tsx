'use client';

import Link from 'next/link';
import { Building2, History, Layers, MapPin, Phone, Ruler, ShieldCheck, UserCheck } from 'lucide-react';
import { CountryHeritageBadge } from '@/components/av-ui';
import { useStoreProfile } from '@/lib/useStoreProfile';

export default function AboutPage() {
  const profile = useStoreProfile();

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 sm:py-20">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-700">
            House of {profile.brandName}
          </p>
          <span className="text-brand-300">·</span>
          <CountryHeritageBadge label="Crafted in India · Parent Company Since 2011" theme="dark" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
          Our Craft, Heritage &amp; Leadership
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">{profile.tagline}</p>
      </div>

      {/* Parent Company Heritage Since 2011 */}
      <section className="rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#E3F0FA]/80 via-[#F6F3FC]/90 to-[#FCE6DA]/65 p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-900">
              <History className="h-4 w-4 text-peach-600" /> Parent House Legacy · In Market Since 2011
            </div>
            <h2 className="font-display text-2xl font-semibold text-brand-900">
              A Contemporary Child Brand Built on 15+ Years of Trust
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {profile.brandName} is our modern digital-first apparel brand launched from a deeply
              established parent textile and garment enterprise operating in India since 2011. Every
              stitch carries over a decade of mill relationships, fabric grading expertise, and
              pan-India fulfillment reliability.
            </p>
          </div>
          <div className="rounded-2xl border border-white/90 bg-white/80 px-5 py-4 text-center shadow-xs backdrop-blur-sm">
            <p className="font-mono text-2xl font-bold text-brand-900">2011</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-peach-700">
              Parent Est. India
            </p>
          </div>
        </div>
      </section>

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
