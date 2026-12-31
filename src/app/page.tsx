import { HomeClient, type HomepageSection } from '@/components/HomeClient';
import type { ProductCardData } from '@/components/ProductCard';
import type { StoreProfile } from '@/lib/useStoreProfile';

export const dynamic = 'force-dynamic';

function getBackendOrigin(): string {
  const configured =
    process.env.BACKEND_ORIGIN ||
    (process.env.NEXT_PUBLIC_API_URL?.startsWith('http')
      ? process.env.NEXT_PUBLIC_API_URL.replace(/\/v1\/?$/, '')
      : null) ||
    (process.env.VERCEL ? 'https://av-brothers-backend.onrender.com' : 'http://127.0.0.1:4000');

  return configured.replace(/\/$/, '');
}

async function fetchPublicJson<T>(origin: string, path: string): Promise<T | undefined> {
  try {
    const response = await fetch(`${origin}/v1${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return undefined;
    const body = (await response.json()) as { data?: T };
    return body?.data;
  } catch {
    return undefined;
  }
}

export default async function HomePage() {
  const origin = getBackendOrigin();
  const fetchedAt = Date.now();

  const [sectionsRes, newArrivalsRes, featuredRes, bestSellersRes, profileRes] =
    await Promise.allSettled([
      fetchPublicJson<HomepageSection[]>(origin, '/cms/homepage'),
      fetchPublicJson<ProductCardData[]>(origin, '/products/new-arrivals?limit=4'),
      fetchPublicJson<ProductCardData[]>(origin, '/products/featured?limit=4'),
      fetchPublicJson<ProductCardData[]>(origin, '/products/best-sellers?limit=4'),
      fetchPublicJson<StoreProfile>(origin, '/pricing/store-profile'),
    ]);

  return (
    <HomeClient
      initialSections={sectionsRes.status === 'fulfilled' ? sectionsRes.value : undefined}
      initialNewArrivals={newArrivalsRes.status === 'fulfilled' ? newArrivalsRes.value : undefined}
      initialFeatured={featuredRes.status === 'fulfilled' ? featuredRes.value : undefined}
      initialBestSellers={bestSellersRes.status === 'fulfilled' ? bestSellersRes.value : undefined}
      initialProfile={profileRes.status === 'fulfilled' ? profileRes.value : undefined}
      initialFetchedAt={fetchedAt}
    />
  );
}
