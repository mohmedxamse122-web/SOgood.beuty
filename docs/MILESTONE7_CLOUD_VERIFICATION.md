# Milestone 7A/B — Cloud verification (before production)

Recorded after approval of Milestone 7A + 7B + Overview.

| # | Check | Pass criteria |
| --- | --- | --- |
| 1 | Apply `007_admin_dashboard.sql` | Migration succeeds |
| 2 | Admin login | Staff with `profiles.role = 'admin'` reaches dashboard |
| 3 | Non-admin blocked | Customer account redirected / signed out; RLS denies admin data |
| 4 | Products | Create, edit, archive, restore work |
| 5 | Categories | Create/update active flag works |
| 6 | Inventory | Qty updates; low-stock filter/overview reflect changes |
| 7 | Orders | Search, status filter, status update, tracking save |
| 8 | Stripe refunds | Refund via deployed `refund-payment` Edge Function |
| 9 | Customers | Visible only to admins (007 policy) |
| 10 | No service role in browser | Only `NEXT_PUBLIC_SUPABASE_ANON_KEY` in admin-web |
| 11 | Vercel production | Build + deploy with real env vars |
| 12 | Mobile unaffected | Expo shop Demo/Cloud path still works |

Also apply later M7 cut migrations (`008_admin_ops.sql`) before using Notifications/Rewards admin screens.
