/** Runtime feature flags from Expo public env */

export const ADMIN_PIN = process.env.EXPO_PUBLIC_ADMIN_PIN || 'sogood';

export const PAYMENTS = {
  stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  /** Edge function / webhook base — optional, no trailing slash */
  paymentsApiUrl: process.env.EXPO_PUBLIC_PAYMENTS_API_URL || '',
  mobileMoneyProvider: process.env.EXPO_PUBLIC_MOBILE_MONEY_PROVIDER || 'demo',
};

export const SHIPPING = {
  /** Carrier / Edge Function URL. Until then local rates + manual tracking. */
  apiUrl: process.env.EXPO_PUBLIC_SHIPPING_API_URL || '',
  defaultFee: 5,
  etaDays: '2–4',
};

export const isStripeConfigured = Boolean(PAYMENTS.stripePublishableKey);
export const isPaymentsApiConfigured = Boolean(PAYMENTS.paymentsApiUrl);
export const isShippingApiConfigured = Boolean(SHIPPING.apiUrl);

/** What hard-phase pieces are live vs still demo */
export function hardPhaseStatus(supabaseOn: boolean) {
  return {
    backend: supabaseOn,
    login: supabaseOn,
    payments: isPaymentsApiConfigured || isStripeConfigured,
    clinicSync: supabaseOn,
    shippingApi: isShippingApiConfigured,
    push: Boolean(
      process.env.EXPO_PUBLIC_EAS_PROJECT_ID ||
        (typeof process !== 'undefined' && process.env.EAS_PROJECT_ID)
    ),
    adminCloud: supabaseOn,
  };
}
