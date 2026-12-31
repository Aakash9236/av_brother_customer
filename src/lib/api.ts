import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || '/v1';

/**
 * Generates an RFC-4122 UUIDv4 that works in non-secure HTTP contexts
 * (such as LAN IPs like http://192.168.x.x:3000 where crypto.randomUUID is absent).
 */
export function createClientUuid(): string {
  const webCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (webCrypto && typeof webCrypto.randomUUID === 'function') {
    return webCrypto.randomUUID();
  }
  if (webCrypto && typeof webCrypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    webCrypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return `vv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

let memoryGuestSessionId: string | null = null;

function getOrCreateGuestSessionId(): string {
  try {
    let guestId = localStorage.getItem('av_guest_session');
    if (!guestId) {
      guestId = createClientUuid();
      localStorage.setItem('av_guest_session', guestId);
    }
    return guestId;
  } catch {
    if (!memoryGuestSessionId) {
      memoryGuestSessionId = createClientUuid();
    }
    return memoryGuestSessionId;
  }
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    let token: string | null = null;
    try {
      token = localStorage.getItem('av_access_token');
    } catch {
      token = null;
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const guestId = getOrCreateGuestSessionId();
    if (guestId) {
      config.headers['x-guest-session'] = guestId;
    }
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as { _retry?: boolean; headers?: Record<string, string>; url?: string };
    if (
      typeof window !== 'undefined' &&
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes('/auth/login') &&
      !original.url?.includes('/auth/refresh') &&
      localStorage.getItem('av_access_token')
    ) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = axios
          .post<{ data: { accessToken: string } }>(`${API_URL}/auth/refresh`, {}, { withCredentials: true })
          .then((res) => {
            const newToken = res.data.data.accessToken;
            localStorage.setItem('av_access_token', newToken);
            return newToken;
          })
          .catch(() => {
            localStorage.removeItem('av_access_token');
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }
      const nextToken = await refreshPromise;
      if (nextToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${nextToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

export function formatINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
}
