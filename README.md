# AV Brothers — Customer Storefront (`AVBrother_Frontend`)

Standalone Next.js 15 customer-facing clothing e-commerce storefront.

## Folder Structure
- `src/app/` — App Router pages (`/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/account/*`, `/auth/*`, `/about`, `/contact`).
- `src/components/` — Storefront UI (`Header`, `Footer`, `ProductCard`, `CartDrawer`, `PriceBreakdownCard`, `av-ui/`).
- `src/lib/` — Storefront API client (`api.ts`, proxies `/v1/*` via `next.config.ts`) and dynamic store profile hook (`useStoreProfile.ts`).
- `src/store/` — Client state (`cart.ts`, `toast.ts`) via Zustand.

## Commands
```bash
pnpm install
pnpm dev         # http://localhost:3000
pnpm type-check
pnpm build
```
