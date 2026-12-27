'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const HeroFallback = ({ className = '' }: { className?: string }) => (
  <div aria-hidden="true" className={`absolute inset-0 av-aurora-band ${className}`} />
);

const PrismFallback = ({ className = '' }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`h-full w-full rounded-3xl av-pastel-gradient opacity-70 blur-xl ${className}`}
  />
);

const DynamicHeroSilkCanvas = dynamic<{ className?: string }>(
  () => import('./ThreeSilkHeroCanvas').then((m) => m.ThreeSilkHeroCanvas),
  { ssr: false, loading: () => <HeroFallback /> },
);

const DynamicAtelierPrismCanvas = dynamic<{ className?: string }>(
  () => import('./ThreeAtelierPrismCanvas').then((m) => m.ThreeAtelierPrismCanvas),
  { ssr: false, loading: () => <PrismFallback /> },
);

function useShouldRenderWebGL(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallViewport = window.innerWidth < 768;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
    const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const saveData = Boolean(nav.connection?.saveData);

    if (reduced || smallViewport || lowMemory || lowCores || saveData) {
      setEnabled(false);
      return;
    }

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const handle = win.requestIdleCallback
      ? win.requestIdleCallback(() => setEnabled(true), { timeout: 900 })
      : window.setTimeout(() => setEnabled(true), 200);

    return () => {
      if (win.cancelIdleCallback) {
        win.cancelIdleCallback(handle);
      } else {
        clearTimeout(handle);
      }
    };
  }, []);

  return enabled;
}

export function HeroSilkCanvas({ className }: { className?: string }) {
  const showWebGL = useShouldRenderWebGL();
  return showWebGL ? <DynamicHeroSilkCanvas className={className} /> : <HeroFallback className={className} />;
}

export function AtelierPrismCanvas({ className }: { className?: string }) {
  const showWebGL = useShouldRenderWebGL();
  return showWebGL ? <DynamicAtelierPrismCanvas className={className} /> : <PrismFallback className={className} />;
}
