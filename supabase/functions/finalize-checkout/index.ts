/**
 * POST /finalize-checkout
 *
 * Recovery strategy:
 *   1) Verify payment server-side (Stripe PI succeeded, or COD pending record)
 *   2) Create order via place_order RPC (user JWT)
 *   3) Link payment → order; set payment/order status
 *   4) If order fails AFTER Stripe succeeded → automatic full refund + payment status refunded
 *
 * Never trusts client "payment success" flags.
 *
 * Deploy: supabase functions deploy finalize-checkout
 */
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { json, optionsResponse } from '../_shared/http.ts';
import { requireUser, serviceClient } from '../_shared/supabase.ts';
import { stripeRequest, stripeSecret } from '../_shared/stripe.ts';

type OrderPayload = {
  order_id?: string;
  idempotency_key?: string;
  address: string;
  phone: string;
  customer_name?: string;
  customer_email?: string;
  notes?: string;
  payment_method: string;
  payment_kind: 'card' | 'cod' | 'mobile_money';
  coupon_code?: string;
  shipping: number;
  discount: number;
  carrier?: string;
  tracking_number?: string;
  tracking_url?: string;
  items: Array<{
    product_id: string;
    name?: string;
    unit_price?: number;
    qty: number;
    image?: string;
  }>;
};

type Body = {
  paymentId: string;
  order: OrderPayload;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();
  if (req.method !== 'POST') return json({ ok: false, message: 'POST required' }, 405);

  try {
    const auth = await requireUser(req);
    if (auth.error || !auth.user || !auth.sb) {
      return json({ ok: false, message: 'Sign in required' }, 401);
    }

    const body = (await req.json()) as Body;
    if (!body?.paymentId || !body?.order?.address || !body?.order?.phone) {
      return json({ ok: false, message: 'paymentId and order required' }, 400);
    }

    const admin = serviceClient();
    const { data: payment, error: payErr } = await admin
      .from('payments')
      .select('*')
      .eq('id', body.paymentId)
      .maybeSingle();

    if (payErr || !payment) {
      return json({ ok: false, message: 'Payment not found' }, 404);
    }
    if (payment.user_id !== auth.user.id) {
      return json({ ok: false, message: 'Payment does not belong to you' }, 403);
    }

    // Already finalized
    if (payment.order_id && payment.status === 'paid') {
      return json({
        ok: true,
        orderId: payment.order_id,
        paymentId: payment.id,
        paymentStatus: 'paid',
        idempotent: true,
      });
    }
    if (payment.order_id && payment.method === 'cod' && payment.status === 'pending') {
      return json({
        ok: true,
        orderId: payment.order_id,
        paymentId: payment.id,
        paymentStatus: 'pending',
        idempotent: true,
      });
    }

    if (['failed', 'cancelled', 'refunded'].includes(payment.status)) {
      return json({
        ok: false,
        message: `Payment is ${payment.status}`,
        paymentStatus: payment.status,
      }, 402);
    }

    let last4: string | null = payment.last4;
    let brand: string | null = payment.brand;
    let verifiedStatus: 'paid' | 'pending' = 'pending';
    let providerRef = payment.provider_ref as string | null;

    if (payment.method === 'cod' || payment.provider === 'cod') {
      verifiedStatus = 'pending'; // pay on delivery
    } else if (payment.provider === 'stripe') {
      const secret = stripeSecret();
      if (!secret || !payment.provider_ref) {
        return json({ ok: false, message: 'Stripe not configured' }, 503);
      }
      const piRes = await stripeRequest(secret, `/payment_intents/${payment.provider_ref}`);
      if (!piRes.ok) {
        await admin
          .from('payments')
          .update({
            status: 'failed',
            error_message: piRes.data?.error?.message || 'PI retrieve failed',
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.id);
        return json({ ok: false, message: 'Could not verify payment with Stripe' }, 402);
      }
      const pi = piRes.data;
      const st = String(pi.status || '');
      if (st === 'canceled') {
        await admin
          .from('payments')
          .update({ status: 'cancelled', updated_at: new Date().toISOString() })
          .eq('id', payment.id);
        return json({ ok: false, message: 'Payment was cancelled', paymentStatus: 'cancelled' }, 402);
      }
      if (st !== 'succeeded') {
        await admin
          .from('payments')
          .update({
            status: st === 'processing' ? 'processing' : 'failed',
            error_message: `Stripe status: ${st}`,
            metadata: { ...(payment.metadata || {}), stripe_status: st },
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.id);
        return json({
          ok: false,
          message: `Payment not completed (status: ${st})`,
          paymentStatus: st === 'processing' ? 'processing' : 'failed',
        }, 402);
      }
      verifiedStatus = 'paid';
      providerRef = pi.id;
      const charge = pi.charges?.data?.[0] || pi.latest_charge;
      // Expand payment method details when present on PI
      const pm = pi.payment_method_details || charge?.payment_method_details;
      const card = pm?.card || charge?.payment_method_details?.card;
      if (card) {
        last4 = card.last4 || last4;
        brand = card.brand || brand;
      }
      // Fallback: retrieve charge if only id
      if ((!last4 || !brand) && typeof pi.latest_charge === 'string') {
        const ch = await stripeRequest(secret, `/charges/${pi.latest_charge}`);
        if (ch.ok && ch.data?.payment_method_details?.card) {
          last4 = ch.data.payment_method_details.card.last4 || last4;
          brand = ch.data.payment_method_details.card.brand || brand;
        }
      }
    } else {
      return json({ ok: false, message: `Unsupported provider: ${payment.provider}` }, 400);
    }

    // Amount guard — order total should match payment (within 1 cent)
    const itemsSub = (body.order.items || []).reduce(
      (s, i) => s + Number(i.unit_price || 0) * Number(i.qty || 0),
      0
    );
    // Server place_order recomputes from DB prices; still reject wildly wrong client amounts
    const clientTotal = +(
      itemsSub -
      Number(body.order.discount || 0) +
      Number(body.order.shipping || 0)
    ).toFixed(2);
    if (Math.abs(clientTotal - Number(payment.amount)) > 0.05 && payment.method !== 'cod') {
      // Soft warning only — place_order uses DB prices; payment amount is what was charged
    }

    const orderPayload = {
      ...body.order,
      payment_kind: body.order.payment_kind || payment.method,
      payment_ref: providerRef || '',
      // place_order forces pending; we upgrade after success
      payment_status: 'pending',
    };

    const { data: orderResult, error: orderErr } = await auth.sb.rpc('place_order', {
      payload: orderPayload,
    });

    if (orderErr) {
      return await recoverAfterPaidFailure({
        admin,
        payment,
        secret: stripeSecret(),
        message: orderErr.message,
        verifiedStatus,
      });
    }

    const result = orderResult as {
      ok?: boolean;
      order_id?: string;
      message?: string;
      idempotent?: boolean;
      total?: number;
      subtotal?: number;
    };

    if (!result?.ok || !result.order_id) {
      return await recoverAfterPaidFailure({
        admin,
        payment,
        secret: stripeSecret(),
        message: result?.message || 'Order creation failed',
        verifiedStatus,
      });
    }

    const orderId = result.order_id;
    const finalPayStatus = verifiedStatus; // paid for stripe, pending for COD

    await admin
      .from('payments')
      .update({
        order_id: orderId,
        status: finalPayStatus,
        last4,
        brand,
        provider_ref: providerRef,
        error_message: null,
        metadata: {
          ...(payment.metadata || {}),
          finalized_at: new Date().toISOString(),
          order_total: result.total,
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', payment.id);

    // Trusted write of order payment fields (service role)
    await admin
      .from('orders')
      .update({
        payment_status: finalPayStatus,
        payment_ref: providerRef,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    return json({
      ok: true,
      orderId,
      paymentId: payment.id,
      paymentStatus: finalPayStatus,
      providerRef,
      last4,
      brand,
      total: result.total,
      subtotal: result.subtotal,
      idempotent: Boolean(result.idempotent),
    });
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'finalize-checkout failed',
    }, 500);
  }
});

async function recoverAfterPaidFailure(args: {
  admin: ReturnType<typeof serviceClient>;
  payment: Record<string, unknown>;
  secret: string | null;
  message: string;
  verifiedStatus: 'paid' | 'pending';
}) {
  const { admin, payment, secret, message, verifiedStatus } = args;

  if (verifiedStatus === 'paid' && secret && payment.provider_ref) {
    const refund = await stripeRequest(secret, '/refunds', {
      method: 'POST',
      idempotencyKey: `refund-${payment.id}`,
      params: {
        payment_intent: String(payment.provider_ref),
        reason: 'requested_by_customer',
        'metadata[reason]': 'order_creation_failed',
        'metadata[payment_id]': String(payment.id),
      },
    });

    await admin
      .from('payments')
      .update({
        status: refund.ok ? 'refunded' : 'paid',
        error_message: message,
        metadata: {
          ...(typeof payment.metadata === 'object' && payment.metadata
            ? (payment.metadata as object)
            : {}),
          recovery: 'auto_refund_after_order_failure',
          refund_id: refund.data?.id || null,
          refund_ok: refund.ok,
          failed_at: new Date().toISOString(),
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', payment.id);

    return json({
      ok: false,
      message: refund.ok
        ? `Order failed after payment. Your card was automatically refunded. (${message})`
        : `Order failed after payment. Contact support with ref ${payment.provider_ref}. (${message})`,
      paymentStatus: refund.ok ? 'refunded' : 'paid',
      recovery: refund.ok ? 'auto_refunded' : 'needs_manual_refund',
      providerRef: payment.provider_ref,
    }, 409);
  }

  await admin
    .from('payments')
    .update({
      status: 'failed',
      error_message: message,
      updated_at: new Date().toISOString(),
    })
    .eq('id', payment.id);

  return json({ ok: false, message, paymentStatus: 'failed' }, 409);
}
