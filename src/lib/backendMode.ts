/**
 * Backend mode — flips automatically when .env Supabase keys are set.
 * Demo (local) when keys are empty; cloud when URL + anon key exist.
 * No code changes required to switch — only fill .env and restart Expo.
 */
import { isSupabaseConfigured } from './supabase';
import {
  hardPhaseStatus,
  isPaymentsApiConfigured,
  isShippingApiConfigured,
  isStripeConfigured,
} from './config';

export type BackendMode = 'demo' | 'cloud';

export function getBackendMode(): BackendMode {
  return isSupabaseConfigured ? 'cloud' : 'demo';
}

export function isCloudMode(): boolean {
  return getBackendMode() === 'cloud';
}

export function isDemoMode(): boolean {
  return getBackendMode() === 'demo';
}

/**
 * Checkout rule (approved):
 * - Demo: guests may place orders (local).
 * - Cloud: guests may browse / search / cart; must sign in to place order.
 */
export function requiresAuthToCheckout(): boolean {
  return isCloudMode();
}

export function backendStatusSummary() {
  const mode = getBackendMode();
  const hard = hardPhaseStatus(isSupabaseConfigured);
  return {
    mode,
    supabase: isSupabaseConfigured,
    stripe: isStripeConfigured,
    paymentsApi: isPaymentsApiConfigured || hard.payments,
    shippingApi: isShippingApiConfigured || hard.shippingApi,
    login: hard.login,
    clinicSync: hard.clinicSync,
    push: hard.push,
    adminCloud: hard.adminCloud,
  };
}
