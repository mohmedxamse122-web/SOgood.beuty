# Milestone 6 — Pre-production verification & hardening backlog

Recorded after Milestone 6 approval (implementation complete; live Supabase/Stripe credentials not yet configured in this environment).

## Required pre-production verification

Run these against a real Supabase project + Stripe **test** mode before production:

| # | Test | Pass criteria |
| --- | --- | --- |
| 1 | Real Stripe test payment | PaymentSheet succeeds with `4242…`; `payments.status = paid`; order created; cart cleared |
| 2 | Failed Stripe payment | Declined test card fails cleanly; no order; cart retained |
| 3 | Cancelled PaymentSheet | User dismisses sheet; no order; payment not `paid` |
| 4 | Duplicate / idempotency | Double-tap Place Order with same idempotency key → one PI, one order, one charge |
| 5 | Paid then forced order failure | After PI `succeeded`, force `place_order` failure → automatic Stripe refund; `payments.status = refunded`; clear recovery message |
| 6 | COD Cloud checkout | Order created; payment `pending`; no Stripe PI |
| 7 | Non-admin refund security | Non-admin JWT cannot call `refund-payment` or mutate `payments` / order payment fields |
| 8 | Cross-check statuses | Supabase `orders` + `payments` + Stripe Dashboard refs align |

## Project hardening / audit backlog

Add before production (during full audit after M8, or earlier if capacity allows):

### Stripe webhooks (high priority)

Support at least:

- `payment_intent.succeeded`
- `charge.refunded`

Purpose: recover payment state if the app closes or loses connection after PaymentSheet success but before `finalize-checkout` completes. Webhook handler should be idempotent and reconcile the `payments` (+ linked `orders`) rows using `provider_ref`.

Suggested Edge Function: `stripe-webhook` with `STRIPE_WEBHOOK_SECRET`; never trust unsigned payloads.

### Related hardening

- Partial refunds (optional)
- Payment reconciliation admin view (orphan `paid` without `order_id`)
- Rate limits / abuse controls on payment Edge Functions
- Confirm PaymentSheet on a production-like **development build** (not only Expo Go)
