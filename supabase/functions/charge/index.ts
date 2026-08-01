/**
 * POST /charge — legacy alias kept for older clients.
 * Prefer create-payment + finalize-checkout (Milestone 6).
 *
 * Card: creates PaymentIntent only (does not confirm or place order).
 * COD: returns COD ref.
 */
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { json, optionsResponse } from '../_shared/http.ts';
import { stripeRequest, stripeSecret } from '../_shared/stripe.ts';

type Body = {
  amount: number;
  currency?: string;
  method: 'mobile_money' | 'card' | 'cod';
  orderId: string;
  phone?: string;
  customerEmail?: string;
  provider?: string;
  idempotencyKey?: string;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();

  try {
    const body = (await req.json()) as Body;
    if (!body?.orderId || typeof body.amount !== 'number') {
      return json({ ok: false, message: 'amount and orderId required' }, 400);
    }

    if (body.method === 'cod') {
      return json({ ok: true, ref: `COD-${body.orderId}`, status: 'pending' });
    }

    if (body.method === 'mobile_money') {
      return json({
        ok: false,
        message: 'Mobile money is not enabled yet. Use create-payment when Waafi goes live.',
        code: 'MOBILE_MONEY_PENDING',
      }, 501);
    }

    const secret = stripeSecret();
    if (!secret) {
      return json({ ok: false, message: 'STRIPE_SECRET_KEY not set on Edge Function' }, 503);
    }

    const amountCents = Math.round(body.amount * 100);
    const piRes = await stripeRequest(secret, '/payment_intents', {
      method: 'POST',
      idempotencyKey: body.idempotencyKey || `charge-${body.orderId}`,
      params: {
        amount: String(amountCents),
        currency: (body.currency || 'usd').toLowerCase(),
        'automatic_payment_methods[enabled]': 'true',
        'metadata[orderId]': body.orderId,
        ...(body.customerEmail ? { receipt_email: body.customerEmail } : {}),
      },
    });

    if (!piRes.ok) {
      return json({ ok: false, message: piRes.data?.error?.message || 'Stripe error' }, 402);
    }

    return json({
      ok: true,
      ref: piRes.data.id,
      clientSecret: piRes.data.client_secret,
      status: piRes.data.status,
      deprecated: true,
      hint: 'Use create-payment + finalize-checkout for production checkout.',
    });
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'Charge failed',
    }, 500);
  }
});
