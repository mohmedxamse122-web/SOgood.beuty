# SO GOOD Beauty — Admin Dashboard (Milestone 7A + 7B + Overview)

Separate Next.js web app sharing the **same Supabase project** as the Expo mobile app.

## Scope (this milestone cut)

- Secure admin login / logout
- Session + `is_admin()` gate (middleware + layout + RLS)
- Overview KPIs
- Products, Categories, Inventory
- Orders (status / tracking)
- Payments + refunds via Edge `refund-payment`
- Customers (requires `007_admin_dashboard.sql`)
- Coupons, Reviews, Support, Activity
- Notifications compose UI + Rewards adjust UI (M8-compatible)
- Improved overview analytics

**Not in web admin yet:** Clinic / Doctor Consultation (Phase 3).

## Setup

1. Apply SQL (if not already):

```text
… → 006_payments.sql → 007_admin_dashboard.sql
```

2. Promote a staff user:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

3. Configure env:

```bash
cp .env.example .env.local
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

**Never** put `SUPABASE_SERVICE_ROLE_KEY` in this app.

4. Run locally:

```bash
npm install
npm run dev
# http://localhost:3000
```

5. Production:

```bash
npm run build
npm start
```

Deploy to **Vercel**: set the same `NEXT_PUBLIC_SUPABASE_*` env vars. Root directory = `admin-web`.

## Security model

| Layer | Behavior |
| --- | --- |
| Middleware | Redirects unauthenticated users; signs out non-admins |
| Layout | Re-checks `is_admin()` |
| RLS / RPCs | Products/orders/payments/customers only writable/readable per policies |
| Refunds | Server action calls Edge Function with user JWT — not a client status flip |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npx tsc --noEmit` | Typecheck |
