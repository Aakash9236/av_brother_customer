import os from 'node:os';
import type { NextConfig } from 'next';

const defaultBackend = process.env.VERCEL
  ? 'https://av-brothers-backend.onrender.com'
  : 'http://127.0.0.1:4000';

const backendOrigin = (process.env.BACKEND_ORIGIN || defaultBackend).replace(/\/$/, '');

const lanDevOrigins = Object.values(os.networkInterfaces())
  .flat()
  .filter((iface): iface is os.NetworkInterfaceInfo => Boolean(iface && iface.family === 'IPv4' && !iface.internal))
  .map((iface) => iface.address);

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  compress: true,
  poweredByHeader: false,
  allowedDevOrigins: Array.from(
    new Set(['localhost', '127.0.0.1', '192.168.1.23', '192.168.1.37', ...lanDevOrigins]),
  ),
  experimental: {
    proxyTimeout: 90_000,
  },
  images: {
    unoptimized: process.env.NODE_ENV === 'development',
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/v1/:path*',
        destination: `${backendOrigin}/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
