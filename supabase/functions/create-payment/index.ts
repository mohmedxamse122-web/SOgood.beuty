/**
 * POST /create-payment
 * Creates a payments row + Stripe PaymentIntent (card) or COD pending record.
 * Idempotent via idempotencyKey.
 *
 * Secrets: STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY (auto), SUPABASE_URL, SUPABASE_ANON_KEY
 * Deploy: supabase functions deploy create-payment
 */
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { json, optionsResponse } from '../_shared/http.ts';
import { requireUser, serviceClient } from '../_shared/supabase.ts';
import { stripeRequest, stripeSecret } from '../_shared/stripe.ts';

type Body = {
  amount: number;
  currency?: string;
  method: 'card' | 'cod' | 'mobile_money';
  idempotencyKey: string;
  orderId?: string;
  customerEmail?: string;
  phone?: string;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();
  if (req.method !== 'POST') return json({ ok: false, message: 'POST required' }, 405);

  try {
    const auth = await requireUser(req);
    if (auth.error || !auth.user) {
      return json({ ok: false, message: 'Sign in required' }, 401);
    }

    const body = (await req.json()) as Body;
    if (!body?.idempotencyKey || typeof body.amount !== 'number' || body.amount < 0) {
      return json({ ok: false, message: 'amount and idempotencyKey required' }, 400);
    }
    if (!['card', 'cod', 'mobile_money'].includes(body.method)) {
      return json({ ok: false, message: 'Invalid method' }, 400);
    }

    const admin = serviceClient();
    const currency = (body.currency || 'usd').toLowerCase();

    // Idempotent replay
    const { data: existing } = await admin
      .from('payments')
      .select('*')
      .eq('idempotency_key', body.idempotencyKey)
      .maybeSingle();

    if (existing) {
      if (existing.user_id !== auth.user.id) {
        return json({ ok: false, message: 'Idempotency key conflict' }, 409);
      }
      return json({
        ok: true,
        paymentId: existing.id,
        providerRef: existing.provider_ref,
        clientSecret: existing.metadata?.client_secret ?? null,
        status: existing.status,
        provider: existing.provider,
        idempotent: true,
      });
    }

    if (body.method === 'cod') {
      const { data: row, error } = await admin
        .from('payments')
        .insert({
          user_id: auth.user.id,
          provider: 'cod',
          method: 'cod',
          status: 'pending',
          amount: body.amount,
          currency,
          provider_ref: body.orderId ? `COD-${body.orderId}` : null,
          idempotency_key: body.idempotencyKey,
          receipt_email: body.customerEmail || auth.user.email,
          metadata: { order_draft_id: body.orderId || null },
        })
        .select('*')
        .single();
      if (error || !row) {
        return json({ ok: false, message: error?.message || 'Could not create COD payment' }, 500);
      }
      return json({
        ok: true,
        paymentId: row.id,
        providerRef: row.provider_ref,
        status: 'pending',
        provider: 'cod',
      });
    }

    if (body.method === 'mobile_money') {
      // Architecture ready — live Waafi wired later
      return json({
        ok: false,
        message: 'Mobile money is not enabled yet. Use card or cash on delivery.',
        code: 'MOBILE_MONEY_PENDING',
      }, 501);
    }

    // Card → Stripe PaymentIntent
    const secret = stripeSecret();
    if (!secret) {
      return json({
        ok: false,
        message: 'STRIPE_SECRET_KEY not set on Edge Function',
        code: 'STRIPE_NOT_CONFIGURED',
      }, 503);
    }

    const amountCents = Math.round(body.amount * 100);
    if (amountCents < 50) {
      return json({ ok: false, message: 'Amount too small for card payment' }, 400);
    }

    const piRes = await stripeRequest(secret, '/payment_intents', {
      method: 'POST',
      idempotencyKey: body.idempotencyKey,
      params: {
        amount: String(amountCents),
        currency,
        'automatic_payment_methods[enabled]': 'true',
        'metadata[user_id]': auth.user.id,
        'metadata[idempotency_key]': body.idempotencyKey,
        ...(body.orderId ? { 'metadata[order_draft_id]': body.orderId } : {}),
        ...(body.customerEmail ? { receipt_email: body.customerEmail } : {}),
      },
    });

    if (!piRes.ok) {
      return json({
        ok: false,
        message: piRes.data?.error?.message || 'Stripe error',
        status: 'failed',
      }, 402);
    }

    const pi = piRes.data;
    const { data: row, error } = await admin
      .from('payments')
      .insert({
        user_id: auth.user.id,
        provider: 'stripe',
        method: 'card',
        status: 'processing',
        amount: body.amount,
        currency,
        provider_ref: pi.id,
        idempotency_key: body.idempotencyKey,
        receipt_email: body.customerEmail || auth.user.email,
        metadata: {
          client_secret: pi.client_secret,
          order_draft_id: body.orderId || null,
          stripe_status: pi.status,
        },
      })
      .select('*')
      .single();

    if (error || !row) {
      return json({ ok: false, message: error?.message || 'Could not save payment' }, 500);
    }

    return json({
      ok: true,
      paymentId: row.id,
      providerRef: pi.id,
      clientSecret: pi.client_secret,
      status: 'processing',
      provider: 'stripe',
      stripeStatus: pi.status,
    });
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'create-payment failed',
    }, 500);
  }
});
