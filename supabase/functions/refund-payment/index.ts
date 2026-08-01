/**
 * POST /refund-payment
 * Admin-only: full Stripe refund + mark payment/order refunded.
 * Mobile clients cannot mark payments refunded directly.
 *
 * Deploy: supabase functions deploy refund-payment
 */
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { json, optionsResponse } from '../_shared/http.ts';
import { requireUser, serviceClient } from '../_shared/supabase.ts';
import { stripeRequest, stripeSecret } from '../_shared/stripe.ts';

type Body = {
  orderId?: string;
  paymentId?: string;
  note?: string;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();
  if (req.method !== 'POST') return json({ ok: false, message: 'POST required' }, 405);

  try {
    const auth = await requireUser(req);
    if (auth.error || !auth.user || !auth.sb) {
      return json({ ok: false, message: 'Sign in required' }, 401);
    }

    const { data: profile } = await auth.sb
      .from('profiles')
      .select('role')
      .eq('id', auth.user.id)
      .maybeSingle();

    if (profile?.role !== 'admin') {
      return json({ ok: false, message: 'Admin access required' }, 403);
    }

    const body = (await req.json()) as Body;
    if (!body.orderId && !body.paymentId) {
      return json({ ok: false, message: 'orderId or paymentId required' }, 400);
    }

    const admin = serviceClient();
    let payment: Record<string, unknown> | null = null;

    if (body.paymentId) {
      const { data, error } = await admin
        .from('payments')
        .select('*')
        .eq('id', body.paymentId)
        .maybeSingle();
      if (error) return json({ ok: false, message: error.message }, 500);
      payment = data;
    } else if (body.orderId) {
      const { data, error } = await admin
        .from('payments')
        .select('*')
        .eq('order_id', body.orderId)
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) return json({ ok: false, message: error.message }, 500);
      payment = data?.[0] ?? null;
    }

    if (!payment) {
      if (body.orderId) {
        const { data } = await auth.sb.rpc('admin_mark_payment_refunded', {
          p_order_id: body.orderId,
          p_note: body.note || 'Refunded by admin (no payment row)',
        });
        const result = (data || {}) as Record<string, unknown>;
        return json({ ok: true, ...result, stripeRefund: false });
      }
      return json({ ok: false, message: 'Payment not found' }, 404);
    }

    if (payment.status === 'refunded') {
      return json({
        ok: true,
        paymentId: payment.id,
        idempotent: true,
        stripeRefund: false,
      });
    }

    let stripeRefundId: string | null = null;
    if (payment.provider === 'stripe' && payment.provider_ref && payment.status === 'paid') {
      const secret = stripeSecret();
      if (!secret) {
        return json({ ok: false, message: 'STRIPE_SECRET_KEY not set' }, 503);
      }
      const refund = await stripeRequest(secret, '/refunds', {
        method: 'POST',
        idempotencyKey: `admin-refund-${payment.id}`,
        params: {
          payment_intent: String(payment.provider_ref),
          'metadata[payment_id]': String(payment.id),
          'metadata[order_id]': String(payment.order_id || body.orderId || ''),
          'metadata[note]': body.note || '',
        },
      });
      if (!refund.ok) {
        return json({
          ok: false,
          message: refund.data?.error?.message || 'Stripe refund failed',
        }, 402);
      }
      stripeRefundId = refund.data.id;
    }

    const orderId = (payment.order_id as string | null) || body.orderId;
    if (orderId) {
      await auth.sb.rpc('admin_mark_payment_refunded', {
        p_order_id: orderId,
        p_note: body.note || 'Refunded by admin',
      });
    } else {
      await admin
        .from('payments')
        .update({
          status: 'refunded',
          metadata: {
            ...((payment.metadata as object) || {}),
            stripe_refund_id: stripeRefundId,
            refund_note: body.note || '',
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);
    }

    if (stripeRefundId) {
      await admin
        .from('payments')
        .update({
          metadata: {
            ...((payment.metadata as object) || {}),
            stripe_refund_id: stripeRefundId,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);
    }

    return json({
      ok: true,
      paymentId: payment.id,
      orderId,
      stripeRefundId,
      stripeRefund: Boolean(stripeRefundId),
    });
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'refund-payment failed',
    }, 500);
  }
});
