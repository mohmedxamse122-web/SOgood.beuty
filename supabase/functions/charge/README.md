# Payments Edge Functions (Milestone 6)

## Recovery strategy

**Recoverable payment record + server verify → place order → auto-refund if order fails.**

Chosen over authorize/capture because PaymentSheet + automatic capture is simpler on Expo, while the `payments` table still lets us reconcile orphans. If Stripe reports `succeeded` but `place_order` fails, `finalize-checkout` creates a Stripe refund immediately and marks the payment `refunded`.

## Deploy

```bash
supabase functions deploy create-payment
supabase functions deploy finalize-checkout
supabase functions deploy refund-payment
supabase functions deploy charge   # legacy alias

supabase secrets set STRIPE_SECRET_KEY=sk_test_…
# optional later: WAAFI_* for mobile money
```

App `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=…
EXPO_PUBLIC_SUPABASE_ANON_KEY=…
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_…
# optional override:
# EXPO_PUBLIC_PAYMENTS_API_URL=https://YOUR_PROJECT.supabase.co/functions/v1
```

SQL: run `supabase/migrations/006_payments.sql` after `005_orders.sql`.

## Flow

1. `POST /create-payment` — payments row + Stripe PaymentIntent (idempotent)
2. Client PaymentSheet confirms card (never trusted alone)
3. `POST /finalize-checkout` — retrieve PI from Stripe → `place_order` → link payment
4. Admin `POST /refund-payment` — Stripe refund + order/payment status

COD skips Stripe; payment stays `pending` (pay on delivery).

## Test cards

Use Stripe test mode: `4242 4242 4242 4242`, any future expiry, any CVC.
