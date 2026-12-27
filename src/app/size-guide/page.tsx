'use client';

import { useState } from 'react';
import Link from 'next/link';

const MENS_IN = [
  ['XS', '36', '28–29', '16.5', '27.0'],
  ['S', '38', '30–31', '17.2', '27.8'],
  ['M', '40', '32–33', '18.0', '28.5'],
  ['L', '42', '34–35', '18.8', '29.2'],
  ['XL', '44', '36–37', '19.5', '30.0'],
  ['XXL', '46', '38–40', '20.2', '30.8'],
];

const WOMENS_IN = [
  ['XS', '32', '26–27', '14.5', '25.0'],
  ['S', '34', '28–29', '15.0', '25.5'],
  ['M', '36', '30–31', '15.5', '26.2'],
  ['L', '38', '32–34', '16.0', '26.8'],
  ['XL', '40', '35–37', '16.6', '27.5'],
  ['XXL', '42', '38–40', '17.2', '28.2'],
];

function toCm(val: string) {
  return val
    .split('–')
    .map((part) => (parseFloat(part) * 2.54).toFixed(1))
    .join('–');
}

export default function SizeGuidePage() {
  const [fitGroup, setFitGroup] = useState<'men' | 'women'>('men');
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  const rows = fitGroup === 'men' ? MENS_IN : WOMENS_IN;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Atelier Fit Chart</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">Size Guide</h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Standard body and garment block measurements for AV Brothers tailored &amp; relaxed silhouettes.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-line-subtle bg-surface-card p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setFitGroup('men')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              fitGroup === 'men' ? 'bg-brand-700 text-white' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Men&apos;s Edit
          </button>
          <button
            type="button"
            onClick={() => setFitGroup('women')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              fitGroup === 'women' ? 'bg-brand-700 text-white' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Women&apos;s Edit
          </button>
        </div>

        <div className="inline-flex rounded-full border border-line-subtle bg-surface-card p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setUnit('in')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              unit === 'in' ? 'bg-peach-300 text-brand-900' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Inches
          </button>
          <button
            type="button"
            onClick={() => setUnit('cm')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              unit === 'cm' ? 'bg-peach-300 text-brand-900' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Centimeters
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line-subtle bg-surface-card text-sm shadow-xs">
        <table className="w-full text-left">
          <thead className="border-b border-line-default bg-brand-50 text-xs uppercase text-brand-700">
            <tr>
              <th className="p-3.5">Size</th>
              <th className="p-3.5">{fitGroup === 'men' ? 'Chest' : 'Bust'} ({unit})</th>
              <th className="p-3.5">Waist ({unit})</th>
              <th className="p-3.5">Shoulder ({unit})</th>
              <th className="p-3.5">Length ({unit})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {rows.map((r) => (
              <tr key={r[0]} className="transition-colors hover:bg-surface-secondary/50">
                <td className="p-3.5 font-semibold text-ink-primary">{r[0]}</td>
                <td className="p-3.5">{unit === 'in' ? r[1] : toCm(r[1])}</td>
                <td className="p-3.5">{unit === 'in' ? r[2] : toCm(r[2])}</td>
                <td className="p-3.5">{unit === 'in' ? r[3] : toCm(r[3])}</td>
                <td className="p-3.5">{unit === 'in' ? r[4] : toCm(r[4])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-2xl border border-peach-200/80 bg-peach-50/70 p-5 text-xs leading-relaxed text-ink-secondary">
        <strong className="text-ink-primary">Fit Advice:</strong> Between two sizes? Select your true size for a sharp tailored silhouette, or size up once for our relaxed linen shirts and structured overshirts.{' '}
        <Link href="/products" className="font-semibold text-brand-700 underline">
          Return to Catalog →
        </Link>
      </div>
    </div>
  );
}
