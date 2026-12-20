import { create } from 'zustand';

/** Smooth luxury deceleration curve (Slow in, slow out) */
export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/** Snappy tactile spring for immediate UI controls (Snappy timing) */
export const SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 32,
  mass: 0.7,
};

/** Calibrated luxury spring for drawers, cards, and modals */
export const LUXURY_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.85,
};

/** Gentle overshoot spring for celebratory & exaggerated feedback */
export const BOUNCE_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 18,
  mass: 0.8,
};

/** Subtle squash-and-stretch keyframe values on press */
export const SQUASH_TAP = {
  scaleX: 1.03,
  scaleY: 0.95,
  transition: { duration: 0.09, ease: LUXURY_EASE },
};

/** Exaggerated horizontal shake for form / coupon errors */
export const ERROR_SHAKE = {
  x: [0, -7, 7, -5, 5, -2, 0],
  transition: { duration: 0.38, ease: 'easeInOut' as const },
};

export interface FlyParticle {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  imageUrl?: string | null;
}

interface CartFlyStore {
  particles: FlyParticle[];
  bagPulseKey: number;
  launchFly: (fromEl: HTMLElement | null, imageUrl?: string | null) => void;
  removeParticle: (id: string) => void;
  pulseBag: () => void;
}

export const useCartFlyStore = create<CartFlyStore>((set) => ({
  particles: [],
  bagPulseKey: 0,

  launchFly: (fromEl, imageUrl) => {
    if (typeof window === 'undefined') return;
    const bagEl = document.getElementById('av-header-bag');
    if (!bagEl) return;

    const bagRect = bagEl.getBoundingClientRect();
    const fromRect = fromEl?.getBoundingClientRect();

    const startX = fromRect ? fromRect.left + fromRect.width / 2 : window.innerWidth / 2;
    const startY = fromRect ? fromRect.top + fromRect.height / 2 : window.innerHeight / 2;
    const endX = bagRect.left + bagRect.width / 2;
    const endY = bagRect.top + bagRect.height / 2;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({
      particles: [...s.particles, { id, startX, startY, endX, endY, imageUrl }],
    }));
  },

  removeParticle: (id) =>
    set((s) => ({
      particles: s.particles.filter((p) => p.id !== id),
    })),

  pulseBag: () => set((s) => ({ bagPulseKey: s.bagPulseKey + 1 })),
}));
