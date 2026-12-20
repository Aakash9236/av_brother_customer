# AV Brothers — Standalone Frontend

Independent frontend workspace containing the customer storefront, admin control center, and shared UI/contract packages.

## Folder Structure

| Folder | Role | Deployed To | Local Port |
| :--- | :--- | :--- | :--- |
| **`storefront/`** | Next.js 15 Customer Storefront (`@av/storefront`) | Vercel (`av-brothers`) | `3000` |
| **`admin/`** | Next.js 15 Admin Control Center (`@av/admin`) | Vercel (`av-brothers-admin`) | `3001` |
| **`packages/ui/`** | Shared `@av/ui` Design System (`AvLogo`, `SplashScreen`, `DataTable`, `Charts`) | Transpiled by apps | — |
| **`packages/config/`** | Shared `@av/config` (`BRAND_CONFIG`) | Transpiled by apps | — |
| **`packages/shared-types/`** | Shared TypeScript types | Transpiled by apps | — |
| **`packages/validation/`** | Shared Zod schemas | Transpiled by apps | — |
| **`packages/api-client/`** | Shared API client helpers | Transpiled by apps | — |
| **`docker/`** | `Dockerfile.storefront` and `Dockerfile.admin` | Container builds | — |

## Quick Start

```bash
pnpm install
pnpm dev
```

Make sure the backend API (`../Backend`) is running on `http://localhost:4000` (or set `BACKEND_ORIGIN` / `NEXT_PUBLIC_API_URL` in `.env.local`).

## Common Commands

```bash
pnpm dev              # Run Storefront (3000) + Admin (3001) in parallel
pnpm dev:storefront   # Run Storefront only
pnpm dev:admin        # Run Admin Panel only
pnpm type-check       # Type-check all apps and packages
pnpm build            # Build packages, Storefront, and Admin
```
