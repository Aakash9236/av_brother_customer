import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const backendOrigin = (
    process.env.BACKEND_ORIGIN ||
    (process.env.VERCEL ? 'https://av-brothers-backend.onrender.com' : 'http://127.0.0.1:4000')
  ).replace(/\/$/, '');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.startsWith('http')
    ? process.env.NEXT_PUBLIC_API_URL
    : `${backendOrigin}/v1`;

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/products',
    '/about',
    '/contact',
    '/faq',
    '/size-guide',
    '/returns-policy',
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.8,
  }));

  try {
    const res = await fetch(`${apiUrl}/products?limit=100`, { next: { revalidate: 3600 } });
    if (!res.ok) return staticRoutes;
    const json = (await res.json()) as { data?: { slug: string }[] };
    const productRoutes: MetadataRoute.Sitemap = (json.data ?? []).map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    }));
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
