# AGENTS.md — Centir Billing Frontend

Healthcare billing system for IPS Centir (Colombia). Built with Next.js 16 App Router, TypeScript, TailwindCSS 3, shadcn/ui, Supabase Auth, and React Query.

## Quick commands

```bash
npm run dev          # Next.js dev server on port 3001
npm run build        # production build
# No lint, typecheck, or test scripts defined in package.json
```

## Setup

Copy `.env.example` → `.env.local` and fill in:
- `NEXT_PUBLIC_API_URL` — backend REST API (default `http://localhost:8080`)
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from `supabase start`
- `SUPABASE_SERVICE_ROLE_KEY` — server-only (used in `"use server"` actions for `auth.admin.createUser` / `updateUserById`); never shipped to the browser

`NEXT_PUBLIC_*` vars are bundled at **build time**, not runtime. The Supabase client throws if they are missing at import time.

## Architecture

```
src/
  app/                    # Next.js App Router
    (app)/                # Authenticated routes (wraps AppLayout + ProtectedRoute)
      billing/            # Medical attentions dashboard
      invoice-processing/ # Invoice management
      radication/         # Invoice radication
      admission-concept/  # Admissions
      admin/              # Admin: users, entities, procedures
    (auth)/               # Public routes
      login/
      change-password/
    page.tsx              # Root — redirects to /login
  components/
    layout/               # AppProviders, AppLayout, ProtectedRoute, constants/types
    ui/                   # shadcn/ui components (barrel via index.ts)
    shared/               # Shared components
  features/               # Business logic per domain (hooks, context)
    admin/
    admission/
    invoice-processing/
    login/context/        # AuthContext — centralized auth & role management
    medical-accounts/
    radication/
  domain/                 # Domain models (admission, patient)
  shared/
    services/             # API service layer (httpClient, authService, admissionService, etc.)
    lib/
      api/config.ts       # API_BASE_URL + ENDPOINTS registry
      auth/jwt.ts         # JWT decode, validation, TTL utilities
      supabase/client.ts  # Supabase singleton
      contexts/           # SettingsContext (font size, etc.)
      utils/              # cn(), constants, date, number, string, search helpers
    hooks/                # Shared React hooks
    types/                # Global TypeScript types (ARL, invoice, RIPS, etc.)
```

## Authentication flow

1. **Login**: Supabase `signInWithPassword` → JWT stored in `localStorage` under key `jwt`
2. **httpClient** (`src/shared/services/httpClient.ts`): auto-attaches `Bearer <token>` to all backend requests; strips token on 401
3. **AuthContext** (`src/features/login/context/AuthContext.tsx`): manages token, role, user name, password-change-required flag
4. **ProtectedRoute** (`src/components/layout/ProtectedRoute.tsx`): handles auth check redirect, role-based route access, forced password change, auto-logout on token expiry
5. **Roles** defined in `ROLE_CONFIG` (AuthContext.tsx): `administracion`, `admisiones`, `facturacion`, `medico` — each with its own allowed routes and nav tabs
6. If a user has `esta_activo: false` in `core.profiles`, login is rejected with a force-logout
7. If `password_change_required: true`, user is forcibly redirected to `/change-password`
8. Auto-logout scheduled via `tokenTtl()`; skipped if TTL > 1 year (testing tokens)

## Database schemas

Three Supabase schemas documented in `DB-STRUCTURE.md`:
- `core` — patients, profiles, roles, admissions, contacts, addresses, catalog tables
- `facturacion` — invoices, totals, line items, billing entities, DIAN resolution ranges
- `servicios_salud` — CUPS codes, procedures, tariffs, service groups

## Conventions

- Code and filenames: **English**. UI text: **Spanish**
- `@/` path alias → `src/`
- Use `cn()` from `@/shared/lib/utils/cn` for Tailwind class merging
- shadcn/ui with CSS variables (`components.json`, `src/index.css`), base color `slate`
- Backend REST endpoints registered in `src/shared/lib/api/config.ts` → `ENDPOINTS`
- Add new roles only to `ROLE_CONFIG` in `AuthContext.tsx`; the role name must match `core.roles.nombre`
- Use barrel exports (`index.ts`) for UI components; import from `@/components/ui`
- `react-router-dom` is in dependencies but the router is Next.js App Router — check usage before adding more react-router code
