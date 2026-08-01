/** Minimal Stripe REST helpers (no Stripe SDK — Deno-friendly) */

export async function stripeRequest(
  secret: string,
  path: string,
  init?: {
    method?: string;
    params?: Record<string, string>;
    idempotencyKey?: string;
  }
) {
  const method = init?.method || (init?.params ? 'POST' : 'GET');
  const headers: Record<string, string> = {
    Authorization: `Bearer ${secret}`,
  };
  if (init?.idempotencyKey) {
    headers['Idempotency-Key'] = init.idempotencyKey;
  }
  let body: string | undefined;
  if (init?.params) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(init.params).toString();
  }
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers,
    body,
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export function stripeSecret(): string | null {
  return Deno.env.get('STRIPE_SECRET_KEY') || null;
}
