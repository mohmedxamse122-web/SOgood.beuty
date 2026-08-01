# Milestone 8 — Notifications & Rewards (complete)

Customer-facing notifications and rewards on mobile, reusing admin compose/adjust tools and existing Supabase infrastructure. **Doctor Consultation remains deferred (Phase 3).** Checkout points redemption is **deferred** — see [`MILESTONE8_REWARDS.md`](./MILESTONE8_REWARDS.md).

## Summary

| Area | Delivered |
| --- | --- |
| Push | Expo token register / replace / unregister; permission handling; denial → Settings + inbox fallback |
| Prefs | `notification_prefs` (push, orders, payments, promotions) via RPC; Demo AsyncStorage |
| Inbox | `user_notifications` + Demo local inbox; read / mark-all-read; deep links |
| Triggers | Order status (admin RPC → notify Edge); refunds; promo campaigns (`type: promotion` + `campaignId`) |
| Rewards | Earn `floor(total)` on first **Delivered**; ledger + profile balance; Profile / Rewards screens |
| Redemption | Documented only — not wired to checkout |

## Files changed (high level)

### SQL
- `supabase/migrations/009_notifications_rewards.sql`

### Edge
- `supabase/functions/notify/index.ts` — admin JWT, inbox fan-out, prefs for promos, deep-link `data`

### Mobile
- `src/lib/notifications.ts` — token lifecycle, deep links, `dispatchOrderNotify`
- `src/lib/notificationInbox.ts` — inbox + prefs (Cloud + Demo)
- `src/lib/rewards.ts` — balance / ledger / Demo earn
- `src/components/CloudBootstrap.tsx` — response listener + register on login
- `src/store.ts` — status → notify / Demo inbox / points
- `app/notifications.tsx`, `app/rewards.tsx`, `app/settings.tsx`
- `app/(tabs)/profile.tsx`, `app/_layout.tsx`, `app/checkout.tsx`
- `scripts/check-env.js`, `.env.example`, `docs/PHASE2_ROADMAP.md`

### Admin web
- `admin-web/src/app/actions.ts` — order-status & refund → `notify`; campaigns pass `campaignId` + `type: 'promotion'`

### Docs
- `docs/MILESTONE8_REWARDS.md`
- `docs/MILESTONE8_COMPLETE.md` (this file)

## Notification architecture

```
Admin order status / refund / campaign
        │
        ▼
admin_update_order / admin_mark_payment_refunded / notify Edge
        │
        ├─► enqueue_user_notification → user_notifications (inbox)
        └─► Expo Push API via push_tokens (if permission + prefs allow)

Mobile:
  registerForPushNotifications → push_tokens (replace per platform)
  Settings prefs → upsert_notification_prefs
  Inbox screen → select user_notifications (RLS own rows)
  Tap → openNotificationDeepLink (track / product / rewards)
```

**Demo Mode:** no Expo delivery; status changes write local inbox; prefs local; local `notifyLocal` when enabled.

## Rewards architecture

```
admin_update_order → status = Delivered
        │
        ▼
award_order_delivered_rewards(order_id)   [security definer, not customer-callable]
        │
        ├─► rewards_ledger (+points, reason=order_delivered)  UNIQUE per order
        ├─► profiles.points += floor(total)
        └─► user_notifications (type=rewards)

Admin adjust → admin_adjust_rewards (existing M7)
Customer read → rewards_ledger + profiles.points (RLS own)
```

## Reward earning & redemption rules

| Rule | Value |
| --- | --- |
| Earn | `floor(order.total)` points when status first becomes **Delivered** |
| Idempotency | Unique index `(order_id) WHERE reason = 'order_delivered'` |
| Redeem | **Deferred** — proposed **100 pts = $1**; see `MILESTONE8_REWARDS.md` |
| Client trust | Never; balance mutations only via server RPCs / admin |

## Security & RLS

- Customers **select** own `user_notifications`, `notification_prefs`, `rewards_ledger`, `push_tokens`
- Customers **cannot** update `profiles.points` or insert ledger rows
- `enqueue_user_notification` / `award_order_delivered_rewards` **not** granted to `authenticated`
- Campaigns + `notify` Edge require `is_admin()`
- No service-role keys in mobile or admin browser

## Manual Cloud setup

1. Apply migrations through **`009_notifications_rewards.sql`**
2. Redeploy Edge Function **`notify`**
3. Set **EAS project ID** (`EXPO_PUBLIC_EAS_PROJECT_ID` / `app.json` extra) for reliable Expo tokens
4. Optional: `EXPO_ACCESS_TOKEN` secret on the function for Expo push auth
5. Confirm admin user can open Admin → Notifications and Orders

## Test results

| Check | Result |
| --- | --- |
| Mobile `tsc --noEmit` | Pass |
| Expo export (iOS) | Pass |
| Admin web `tsc` + `next build` | Pass |
| Demo Mode paths | Present (local inbox, prefs, earn-on-Delivered) |
| Cloud device push / live campaign | Requires applied `009` + redeployed `notify` + EAS project + physical device |

## Known issues / intentional gaps

1. **Points redemption at checkout** deferred (documented).
2. Broadcast promo inbox fans out to profiles (cap 5000); very large user bases need batching later.
3. Order-status push from mobile in-app admin requires that session to be admin (same as M7).
4. Clinic / Doctor Consultation still Phase 3.

## What remains for the full project audit

Do **not** start until Milestone 8 is approved:

- UI consistency, a11y, performance, dead code
- Security pass (incl. M6 Stripe live verification + webhook backlog)
- M7 Cloud verification leftovers
- Query / folder / docs polish
- Then Phase 3: Doctor Consultation & Free Ticket Booking
