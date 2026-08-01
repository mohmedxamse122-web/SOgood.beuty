# SO GOOD Beauty — Phase 2+ roadmap

Production-ready skincare e-commerce on **Supabase-first** architecture.
No Node/Express in Phase 2. A separate **web Admin Dashboard** is planned after the mobile core is solid.

## Architecture

| Layer | Choice |
| --- | --- |
| Mobile app | Expo + TypeScript (this repo) |
| Auth / DB / RLS / Realtime / Storage | Supabase |
| Server logic | Supabase Edge Functions (`charge`, `notify`, `shipping`) |
| Local persistence | Zustand + AsyncStorage (demo + offline) |
| Admin (future) | Separate responsive **web** app, same Supabase project |

**Mode switch:** empty `EXPO_PUBLIC_SUPABASE_*` → **demo**. Keys filled → **cloud**. See `src/lib/backendMode.ts`.

## Mobile milestones (Phase 2)

| # | Milestone | Status |
| --- | --- | --- |
| 0 | Environment (migrations, dual-mode, docs) | Done |
| 1 | Authentication (session, gate checkout when cloud) | Done |
| 2 | Profile & addresses sync | Done |
| 4 | Cart & wishlist persistence | Done |
| 3 | Product management (admin CRUD + live catalog) | Done |
| 5 | Order management | Done |
| 6 | Payments (Stripe / COD; mobile money ready) | Done |
| 7 | **Web Admin Dashboard** (separate app, same Supabase) | Done — approved |
| 8 | Notifications & rewards | Done — awaiting approval |

**Checkout rule (cloud):** guests browse / search / cart; **must sign in to place order**.

Stop after each milestone for approval before the next.

### Milestone 6 follow-ups (before production)

See [`docs/MILESTONE6_PREPRODUCTION.md`](./MILESTONE6_PREPRODUCTION.md): live Stripe/COD verification checklist + Stripe webhooks hardening backlog (`payment_intent.succeeded`, `charge.refunded`).

### Milestone 7 plan

See [`docs/MILESTONE7_ADMIN_PLAN.md`](./MILESTONE7_ADMIN_PLAN.md) and Cloud checks in [`docs/MILESTONE7_CLOUD_VERIFICATION.md`](./MILESTONE7_CLOUD_VERIFICATION.md).

### Milestone 8

Customer notifications (push + inbox) and rewards earn/history. Redemption deferred — see [`docs/MILESTONE8_REWARDS.md`](./MILESTONE8_REWARDS.md) and [`docs/MILESTONE8_COMPLETE.md`](./MILESTONE8_COMPLETE.md).

## After Milestone 8 (before doctor booking)

Do **not** jump straight into doctor booking. First run a full project audit:

- UI consistency
- Bugs
- Performance
- Security (including M6 payment verification + Stripe webhooks)
- Accessibility
- Duplicate code removal
- Database query optimization
- Folder structure review
- Documentation

Then: **Doctor Consultation & Free Ticket Booking**.

## Web Admin Dashboard (Milestone 7)

Separate responsive web app (**Next.js** recommended), **same Supabase** backend and RLS/`is_admin()`.

Planned modules (see detailed plan for MVP vs stubs):

- Dashboard overview & analytics
- Product / category / inventory management
- Order management
- Payment / refund visibility
- Customer management
- Promotions & coupons
- Notifications compose UI (shared with M8)
- Reviews moderation
- Rewards adjust UI (shared ledger with M8)
- Support tickets
- User roles & permissions (v1 = admin binary)
- Activity logs
- Improved overview analytics

Location: `admin-web/` sibling — **not** inside the Expo mobile tab bar.

Temporary mobile Admin desk remains for field/clinic use; web is the primary ops UI.


## SQL apply order (when you have a project)

1. `supabase/schema.sql`
2. `supabase/migrations/002_phase2.sql`
3. `supabase/migrations/003_avatars_storage.sql`
4. `supabase/migrations/004_products_catalog.sql`
5. `supabase/migrations/005_orders.sql`
6. `supabase/migrations/006_payments.sql`
7. `supabase/migrations/007_admin_dashboard.sql`
8. `supabase/migrations/008_admin_ops.sql`
9. Paste URL + anon key + Stripe publishable key into mobile `.env`
10. Deploy Edge Functions: `create-payment`, `finalize-checkout`, `refund-payment`, `notify`
11. `supabase secrets set STRIPE_SECRET_KEY=sk_test_…`
12. Admin web: copy `admin-web/.env.example` → `.env.local` with same URL + anon key
13. `npx expo start -c` (mobile) / `cd admin-web && npm run dev` (admin)
14. Promote admin: `update public.profiles set role = 'admin' where email = 'you@…';`

## Quality bar

Each milestone: `tsc` clean, Simulator smoke, full shop path (Home → Search → Categories → PDP → Wishlist → Cart → Checkout → Orders) still works in **demo** mode.
