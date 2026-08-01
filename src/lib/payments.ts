/**
 * Payments — Milestone 6
 *
 * Cloud + Stripe: create-payment → PaymentSheet → finalize-checkout (server verifies).
 * Cloud + COD: create-payment → finalize-checkout (no Stripe).
 * Demo: simulated payment only — never pretends a real charge occurred.
 *
 * Recovery: if Stripe succeeded but order fails, finalize-checkout auto-refunds.
 */
import { Alert, Platform } from 'react-native';
import { isCloudMode, isDemoMode } from './backendMode';
import { isStripeConfigured, PAYMENTS } from './config';
import { getSupabase, isSupabaseConfigured, supabaseConfig } from './supabase';
import type { CartItem, PaymentStatus } from '../store';

export type PaymentMethodKind = 'mobile_money' | 'card' | 'cod';

export type CheckoutPaymentResult =
  | {
      ok: true;
      orderId: string;
      paymentId?: string;
      paymentStatus: PaymentStatus;
      paymentRef?: string;
      last4?: string;
      brand?: string;
      simulated?: boolean;
      message?: string;
    }
  | { ok: false; message: string; paymentStatus?: PaymentStatus };

function functionsBase(): string | null {
  if (PAYMENTS.paymentsApiUrl) {
    return PAYMENTS.paymentsApiUrl.replace(/\/$/, '');
  }
  if (isSupabaseConfigured && supabaseConfig.url) {
    return `${supabaseConfig.url.replace(/\/$/, '')}/functions/v1`;
  }
  return null;
}

async function authHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (supabaseConfig.anonKey) headers.apikey = supabaseConfig.anonKey;
  const sb = getSupabase();
  if (sb) {
    const { data } = await sb.auth.getSession();
    if (data.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
    }
  }
  return headers;
}

export function kindFromLabel(label: string): PaymentMethodKind {
  const l = label.toLowerCase();
  if (l.includes('cod') || l.includes('cash') || l.includes('gacanta') || l.includes('livraison')) {
    return 'cod';
  }
  if (l.includes('mobile') || l.includes('money') || l.includes('moov') || l.includes('waafi')) {
    return 'mobile_money';
  }
  return 'card';
}

export function normalizePaymentStatus(status: string | undefined | null): PaymentStatus {
  switch (status) {
    case 'cod':
      return 'pending';
    case 'pending':
    case 'processing':
    case 'paid':
    case 'failed':
    case 'cancelled':
    case 'refunded':
      return status;
    default:
      return 'pending';
  }
}

export function isLiveStripeCheckout(): boolean {
  return isCloudMode() && isStripeConfigured && Boolean(functionsBase());
}

/** Present Stripe PaymentSheet when native module is available */
async function confirmCardWithPaymentSheet(clientSecret: string): Promise<
  { ok: true } | { ok: false; message: string; cancelled?: boolean }
> {
  try {
    // Dynamic import so Demo / builds without native linking still load JS
    const stripe = await import('@stripe/stripe-react-native');
    const { initPaymentSheet, presentPaymentSheet } = stripe;
    const init = await initPaymentSheet({
      paymentIntentClientSecret: clientSecret,
      merchantDisplayName: 'SO GOOD Beauty',
      allowsDelayedPaymentMethods: false,
      returnURL: 'sogood://stripe-redirect',
    });
    if (init.error) {
      return { ok: false, message: init.error.message };
    }
    const presented = await presentPaymentSheet();
    if (presented.error) {
      const cancelled =
        presented.error.code === 'Canceled' ||
        /cancel/i.test(presented.error.message || '');
      return {
        ok: false,
        message: cancelled ? 'Payment cancelled' : presented.error.message,
        cancelled,
      };
    }
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'PaymentSheet unavailable';
    return {
      ok: false,
      message:
        Platform.OS === 'web'
          ? 'Card payments require the iOS/Android app with Stripe.'
          : `${msg}. Use a development build with Stripe, or choose Cash on Delivery.`,
    };
  }
}

export type RunCheckoutInput = {
  amount: number;
  currency?: string;
  method: PaymentMethodKind;
  methodLabel: string;
  idempotencyKey: string;
  orderId: string;
  address: string;
  phone: string;
  notes?: string;
  customerName?: string;
  customerEmail?: string;
  couponCode?: string | null;
  shipping: number;
  discount: number;
  carrier?: string;
  cart: CartItem[];
};

/**
 * Full checkout payment + order creation.
 * Cloud Stripe/COD goes through Edge Functions. Demo stays local/simulated.
 */
export async function runCheckoutPayment(
  input: RunCheckoutInput
): Promise<CheckoutPaymentResult> {
  // ── Demo Mode: simulated only ─────────────────────────────────
  if (isDemoMode() || !isCloudMode()) {
    if (input.method === 'mobile_money') {
      // Still allow simulated mobile money in demo
    }
    return {
      ok: true,
      orderId: input.orderId,
      paymentStatus: input.method === 'cod' ? 'pending' : 'paid',
      paymentRef:
        input.method === 'cod'
          ? `COD-SIM-${input.orderId}`
          : `DEMO-${input.method.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      simulated: true,
      message: 'Simulated payment — no real charge. Demo Mode.',
    };
  }

  if (input.method === 'mobile_money') {
    return {
      ok: false,
      message: 'Mobile money is coming soon. Please use card or cash on delivery.',
    };
  }

  const base = functionsBase();
  if (!base) {
    return { ok: false, message: 'Payments API not configured' };
  }

  const headers = await authHeaders();
  if (!headers.Authorization) {
    return { ok: false, message: 'Sign in to pay' };
  }

  // 1) Create payment record (+ PaymentIntent for card)
  const createRes = await fetch(`${base}/create-payment`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency || 'usd',
      method: input.method,
      idempotencyKey: input.idempotencyKey,
      orderId: input.orderId,
      customerEmail: input.customerEmail,
      phone: input.phone,
    }),
  });
  const created = (await createRes.json()) as {
    ok?: boolean;
    message?: string;
    paymentId?: string;
    clientSecret?: string;
    providerRef?: string;
    status?: string;
    code?: string;
  };

  if (!createRes.ok || !created.ok || !created.paymentId) {
    return {
      ok: false,
      message: created.message || 'Could not start payment',
      paymentStatus: 'failed',
    };
  }

  // 2) Card → PaymentSheet confirm (client UI only; server still verifies)
  if (input.method === 'card') {
    if (!isStripeConfigured) {
      return {
        ok: false,
        message: 'Add EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY for card payments, or use Cash on Delivery.',
      };
    }
    if (!created.clientSecret) {
      return { ok: false, message: 'Missing Stripe client secret' };
    }
    const sheet = await confirmCardWithPaymentSheet(created.clientSecret);
    if (!sheet.ok) {
      return {
        ok: false,
        message: sheet.message,
        paymentStatus: sheet.cancelled ? 'cancelled' : 'failed',
      };
    }
  }

  // 3) Finalize — server verifies Stripe / COD, then places order
  const finalizeRes = await fetch(`${base}/finalize-checkout`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      paymentId: created.paymentId,
      order: {
        order_id: input.orderId,
        idempotency_key: input.idempotencyKey,
        address: input.address,
        phone: input.phone,
        customer_name: input.customerName || '',
        customer_email: input.customerEmail || '',
        notes: input.notes || '',
        payment_method: input.methodLabel,
        payment_kind: input.method,
        coupon_code: input.couponCode || '',
        shipping: input.shipping,
        discount: input.discount,
        carrier: input.carrier || '',
        items: input.cart.map((c) => ({
          product_id: c.product.id,
          name: c.product.name,
          unit_price: c.product.price,
          qty: c.qty,
          image: c.product.image || '',
        })),
      },
    }),
  });

  const finalized = (await finalizeRes.json()) as {
    ok?: boolean;
    message?: string;
    orderId?: string;
    paymentId?: string;
    paymentStatus?: string;
    providerRef?: string;
    last4?: string;
    brand?: string;
    recovery?: string;
  };

  if (!finalizeRes.ok || !finalized.ok || !finalized.orderId) {
    return {
      ok: false,
      message: finalized.message || 'Checkout failed',
      paymentStatus: normalizePaymentStatus(finalized.paymentStatus),
    };
  }

  return {
    ok: true,
    orderId: finalized.orderId,
    paymentId: finalized.paymentId || created.paymentId,
    paymentStatus: normalizePaymentStatus(finalized.paymentStatus),
    paymentRef: finalized.providerRef || created.providerRef,
    last4: finalized.last4,
    brand: finalized.brand,
  };
}

/** Admin: trigger full refund via Edge Function (not client status flip alone) */
export async function adminRefundPayment(input: {
  orderId: string;
  note?: string;
}): Promise<{ ok: true; stripeRefund?: boolean } | { ok: false; message: string }> {
  const base = functionsBase();
  if (!base || !isCloudMode()) {
    return { ok: false, message: 'Cloud refunds require Supabase + Edge Function' };
  }
  const headers = await authHeaders();
  const res = await fetch(`${base}/refund-payment`, {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const json = (await res.json()) as { ok?: boolean; message?: string; stripeRefund?: boolean };
  if (!res.ok || !json.ok) {
    return { ok: false, message: json.message || 'Refund failed' };
  }
  return { ok: true, stripeRefund: json.stripeRefund };
}

/** @deprecated Prefer runCheckoutPayment — kept for any leftover callers */
export async function processPayment(req: {
  amount: number;
  currency?: string;
  method: PaymentMethodKind;
  orderId: string;
  phone?: string;
  customerEmail?: string;
}): Promise<{
  ok: boolean;
  status: PaymentStatus;
  ref?: string;
  clientSecret?: string;
  message?: string;
}> {
  if (req.method === 'cod') {
    return { ok: true, status: 'pending', ref: `COD-${req.orderId}` };
  }
  if (isDemoMode()) {
    return {
      ok: true,
      status: 'paid',
      ref: `DEMO-${req.method.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      message: 'Simulated payment — no real charge. Demo Mode.',
    };
  }
  Alert.alert('Payments', 'Use checkout flow (runCheckoutPayment).');
  return { ok: false, status: 'failed', message: 'Use runCheckoutPayment' };
}
