# Milestone 7 — Admin Dashboard Implementation Plan

**Status:** Milestone 7 complete (7A–7D modules) — awaiting approval before Milestone 8  
**Prerequisite:** Milestone 6 approved  
**Constraint:** Same Supabase project as the SO GOOD mobile app. No second backend.

---

## 1. Goal

Ship a **separate responsive web Admin Dashboard** for SO GOOD Beauty staff to operate catalog, orders, payments, customers, and related ops — reusing existing schema, RLS, RPCs, Storage, and Edge Functions.

The temporary mobile Admin desk (`app/admin`) remains a thin field tool. The **web app is the system of record UI** for day-to-day operations.

---

## 2. Alignment with roadmap

| Item | Decision |
| --- | --- |
| Previous roadmap label for M7 | “Mobile admin ops polish” |
| **This Milestone 7 (approved direction)** | **Web Admin Dashboard** |
| Mobile admin desk | Keep; light polish only if needed to call the same RPCs — not the primary M7 deliverable |
| Milestone 8 | Notifications & Rewards (mobile + schema/Edge) — after M7 approval cycle |
| After M8 | Full audit/security/payment testing (includes [M6 pre-production checklist](./MILESTONE6_PREPRODUCTION.md) + Stripe webhooks) |
| Then | Doctor Consultation & Free Ticket Booking |

---

## 3. Recommended web framework

### Recommendation: **Next.js 15 (App Router) + TypeScript + Tailwind CSS**

| Option | Verdict |
| --- | --- |
| **Next.js App Router** | **Recommended** — SSR/SSG for login shell, easy Supabase SSR auth cookies, API routes only if needed for webhook proxies, strong ecosystem, easy Vercel deploy |
| Vite + React SPA | Viable; simpler hosting; auth session handling is more manual (localStorage). Slightly weaker for future SSR admin reports |
| Remix / other | Overkill for this milestone |

### Supporting libraries (proposed)

| Concern | Choice |
| --- | --- |
| Supabase | `@supabase/supabase-js` + `@supabase/ssr` |
| UI | Tailwind + headless primitives (e.g. Radix) — match mobile tokens, not a heavy paid kit |
| Tables / filters | TanStack Table + TanStack Query |
| Forms | React Hook Form + Zod |
| Charts (overview) | Recharts or Chart.js |
| Icons | Lucide |
| Deploy | Vercel (or any Node host); env: same Supabase URL + **anon** key; never ship service role to the browser |

### Why not put admin inside Expo web

Expo web is not a good long-term admin surface (navigation, data grids, keyboard workflows, SEO-less ops UI). Roadmap already specifies a sibling web app.

---

## 4. Project / folder structure

Convert the current single Expo app into a **lightweight monorepo** (or sibling folder) without rewriting mobile:

### Recommended layout

```
sogood-beauty/                    # keep as mobile package OR rename to apps/mobile later
admin-web/                        # NEW — Next.js Admin Dashboard
  app/
    (auth)/login/page.tsx
    (dashboard)/
      layout.tsx                  # sidebar shell + admin gate
      page.tsx                    # overview
      products/
      categories/
      inventory/
      orders/
      payments/
      customers/
      coupons/
      reviews/
      support/
      clinic/                     # visit desk (optional v1)
      notifications/              # stub until M8
      rewards/                    # stub until M8
      activity/
      settings/
  components/
  lib/
    supabase/
      client.ts                   # browser
      server.ts                   # cookies/SSR
      middleware.ts               # session refresh + admin role gate
    api/                          # typed helpers wrapping tables/RPCs
    auth.ts
    permissions.ts
  types/
docs/
  MILESTONE7_ADMIN_PLAN.md        # this file
supabase/                         # SHARED — stays at repo root (or packages/supabase)
  schema.sql
  migrations/
  functions/
```

### Package management

- **Phase A (simplest):** `admin-web/` as a sibling folder with its own `package.json`; shared types copied lightly or imported via relative path to a future `packages/shared`.
- **Phase B (optional later):** pnpm workspaces (`apps/mobile`, `apps/admin-web`, `packages/shared`).

Do **not** duplicate Supabase migrations inside `admin-web`.

---

## 5. How it shares Supabase with mobile

```
┌─────────────────┐     ┌──────────────────┐
│  Expo mobile    │     │  admin-web       │
│  anon key +     │     │  anon key +      │
│  user JWT       │     │  admin JWT       │
└────────┬────────┘     └────────┬─────────┘
         │                       │
         └───────────┬───────────┘
                     ▼
              Supabase project
         Auth · Postgres · RLS · Storage
         RPCs · Edge Functions
```

| Shared | Not shared |
| --- | --- |
| Project URL, anon key | Service role (Edge/server only) |
| `profiles.role = 'admin'` | Mobile PIN (`EXPO_PUBLIC_ADMIN_PIN`) — web uses Auth + role only |
| Tables, RLS, Storage buckets | Expo AsyncStorage / Zustand |
| `admin_update_order`, `admin_mark_payment_refunded`, `refund-payment` | Demo Mode |

**Single source of truth:** Postgres. Mobile and web are clients.

---

## 6. Authentication & authorization architecture

### Auth

1. Supabase Auth email/password (staff accounts).
2. Optional later: magic link / Google Workspace SSO.
3. Next.js middleware refreshes session cookies (`@supabase/ssr`).
4. Every `(dashboard)` layout:
   - Must have session
   - Must load `profiles.role === 'admin'` (via `is_admin()` RPC or profile select)
   - Else redirect to `/login` with error

### PIN

- **Do not** use mobile `ADMIN_PIN` as web security.
- Optional: extra 2FA later; not required for M7 MVP.

### Permissions model (v1 → v2)

**v1 (M7 MVP):** binary `profiles.role`: `customer` | `admin` (existing). All admin pages require `admin`.

**v2 (later):** extend role enum or `staff_permissions` table, e.g. `orders:write`, `products:write`, `refunds:execute`, `customers:read`. Plan UI with a `permissions.ts` map so pages can soft-disable actions early.

### Sensitive actions

| Action | Path |
| --- | --- |
| Advance/cancel order | `admin_update_order` RPC |
| Refund | Edge `refund-payment` (never client-only status flip for Stripe) |
| Product write | Direct table upsert under `products_admin_write` RLS |
| Payment status | Service role / admin RPCs only |

### Required schema addition for Customers module

Today `profiles` RLS is **own-only** — admins cannot list customers.

**Migration `007_admin_dashboard.sql` (when implementing):**

- `profiles_admin_select` — `is_admin()` can SELECT all profiles (no email change by non-owners unless explicit)
- Optional: `activity_logs` writers from Edge/RPC on admin mutations
- Optional: SQL views `admin_sales_daily`, `admin_low_stock` for overview

---

## 7. Pages & modules

### MVP (Milestone 7 implementation target)

Ship a usable ops console first; stub pages that depend on M8.

| Route | Purpose | Backend readiness |
| --- | --- | --- |
| `/login` | Staff sign-in | Ready |
| `/` Overview | KPIs: orders today, revenue (paid), pending orders, low stock count | Aggregates on `orders`/`payments`/`products` |
| `/products` | List / create / edit / archive / images | Ready (same as mobile) |
| `/categories` | CRUD active categories | Ready |
| `/inventory` | Stock qty, low-stock filter, quick adjust | Ready (`stock_qty`) |
| `/orders` | Search, filter status, detail, advance, tracking, cancel | Ready + RPCs |
| `/orders/[id]` | Line items, events timeline, payment summary | Ready |
| `/payments` | List payments, status, link to order, trigger refund | Ready + `refund-payment` |
| `/customers` | Search profiles, order history link | Needs admin SELECT policy |
| `/coupons` | CRUD coupons | Table ready; redemption ledger optional later |
| `/reviews` | Approve / reject | Table ready |
| `/support` | `support_tickets` queue | Table ready (unused in mobile) |
| `/clinic` | `visit_tickets` desk | Ready (parity with mobile) |
| `/activity` | Read `activity_logs` | Table ready; need writers |

### Stubs (UI shell + “Coming in Milestone 8”)

| Route | Why stub |
| --- | --- |
| `/notifications` | No notifications table yet; M8 |
| `/rewards` | Ledger exists but no productized flows; M8 |

### Eventual full list (post-M7 iterations)

Dashboard analytics depth, promotions calendars, richer RBAC, notification broadcast composer, rewards campaigns, export CSV, audit trail completeness — after MVP approval.

---

## 8. Permissions matrix (v1)

| Capability | customer | admin |
| --- | --- | --- |
| Browse store (mobile) | ✓ | ✓ |
| Place orders | ✓ | ✓ |
| Read own orders/payments | ✓ | ✓ |
| Admin web login | ✗ | ✓ |
| Manage products/categories/inventory | ✗ | ✓ |
| Manage all orders / tracking | ✗ | ✓ |
| Execute Stripe refunds | ✗ | ✓ |
| List customers | ✗ | ✓ (after 007) |
| Manage coupons / reviews / support | ✗ | ✓ |
| Read activity logs | ✗ | ✓ |

---

## 9. Data / API layer design

Prefer **direct Supabase client from the browser** with admin JWT + RLS (same pattern as mobile admin). Use Edge Functions only where already required (refunds, future notify).

```
lib/api/products.ts    → from('products')
lib/api/orders.ts      → from('orders') + rpc('admin_update_order')
lib/api/payments.ts    → from('payments') + fetch(refund-payment)
lib/api/customers.ts   → from('profiles')  // after 007
lib/api/stats.ts       → RPC or views for overview cards
```

Optional later: `admin_dashboard_stats()` security definer RPC for one-roundtrip KPIs.

---

## 10. UX / design direction

- Desktop-first responsive (sidebar → drawer on mobile widths)
- Reuse brand tokens: accent `#111111`, gold `#B8956C`, soft green `#6B8F71`, fonts Instrument Serif (display sparingly) + DM Sans
- Dense data tables, not marketing cards
- Clear empty / loading / error states
- Confirm dialogs for cancel, refund, archive

Avoid purple SaaS clichés; keep SO GOOD editorial-retail feel in a restrained ops chrome.

---

## 11. Security checklist (M7)

- [ ] Middleware blocks non-admin before rendering dashboard
- [ ] No service role in Next.js client bundles
- [ ] Refunds only via `refund-payment`
- [ ] CSRF: same-origin + Supabase cookie patterns
- [ ] Activity log important writes (refund, role change, archive)
- [ ] Env separation: `NEXT_PUBLIC_SUPABASE_*` only for public keys
- [ ] CORS already open on Edge Functions — consider locking to admin origin later

---

## 12. Proposed implementation phases (after plan approval)

### Phase 7A — Foundation
- Scaffold `admin-web` (Next.js)
- Auth login + middleware admin gate
- Shell layout (nav)
- Migration `007_admin_dashboard.sql` (profiles admin read, optional stats views, activity helpers)

### Phase 7B — Core commerce ops
- Products, categories, inventory
- Orders list/detail + status/tracking/cancel
- Payments list + refund action

### Phase 7C — CRM & content ops
- Customers
- Coupons
- Reviews moderation
- Support tickets
- Clinic desk (optional parity)
- Activity log viewer

### Phase 7D — Overview + polish
- Dashboard KPIs + simple charts
- Stub Notifications & Rewards pages
- README + deploy docs
- Soft-deprecate reliance on mobile admin for heavy ops (keep PIN desk for clinic/field)

**Stop after each phase for smoke approval if desired; otherwise deliver 7A–7D as one Milestone 7 with a clear MVP cut.**

Suggested **MVP cut for first approval:** 7A + 7B + Overview (7D lite). 7C can follow immediately in the same milestone if time allows.

---

## 13. Explicit non-goals for Milestone 7

- Milestone 8 Notifications & Rewards product flows
- Stripe webhook implementation (tracked in [M6 pre-production](./MILESTONE6_PREPRODUCTION.md); implement before production / during audit)
- Doctor booking
- Replacing Supabase with a custom API
- Building admin inside Expo tabs

---

## 14. Success criteria

1. Staff admin can sign in on web and only `role = admin` enters the app  
2. Products/orders/payments operable end-to-end against the same Cloud DB as mobile  
3. Refund from web hits Stripe via existing Edge Function  
4. Customer list works after 007 RLS  
5. Mobile shop Demo + Cloud flows remain unbroken  
6. Docs updated: run admin locally, env vars, promote admin SQL  

---

## 15. Open questions for your approval

1. **MVP cut:** Approve **7A+7B+Overview** first, or full **7A–7D** in one go?  
2. **Monorepo style:** Sibling `admin-web/` now (recommended), or jump straight to pnpm workspaces?  
3. **Clinic desk on web:** Include in M7 or leave mobile-only?  
4. **Hosting:** Vercel assumed — any preference?  

---

## 16. Stop condition

This document is the Milestone 7 design deliverable.

**No Admin Dashboard code has been generated.**  
Awaiting your approval of this plan (and answers to §15) before scaffolding `admin-web/` or writing `007_*.sql`.
