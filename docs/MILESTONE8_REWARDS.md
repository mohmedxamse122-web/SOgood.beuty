# Milestone 8 — Rewards rules

## Earning (implemented, server-side)

| Event | Points | Idempotency |
| --- | --- | --- |
| Order first reaches **Delivered** | `floor(order.total)` (USD dollars as points; 0 if total &lt; 1) | Unique index on `rewards_ledger(order_id)` where `reason = 'order_delivered'` |

Award path: `admin_update_order` → `award_order_delivered_rewards(order_id)`  
Also writes a `user_notifications` row (`type = rewards`).

Customers **cannot** insert into `rewards_ledger` or update `profiles.points` (RLS).

Admin manual adjustments: existing `admin_adjust_rewards(user_id, points, reason)`.

## Redemption (deferred to hardening / audit)

**Not wired into mobile checkout in Milestone 8** — checkout discounts still use coupon codes (`SOGOOD10`, `FREESHIP`) and Cloud `place_order` does not yet debit points.

### Proposed rule (for next hardening phase)

| Rule | Value |
| --- | --- |
| Rate | **100 points = $1.00** off order subtotal |
| Min redeem | 100 points |
| Max redeem | `min(balance, floor(subtotal * 100))` so discount cannot exceed subtotal |
| Server | New security-definer RPC e.g. `redeem_points_at_checkout` that locks profile, inserts negative ledger row (`reason = 'order_redeem'`), returns discount amount; called only from `place_order` / finalize |
| Anti-abuse | Never trust client-supplied balance; prevent negative points; one redeem per order idempotency key |

Until that RPC exists, Profile shows balance + history only and explains earning.
