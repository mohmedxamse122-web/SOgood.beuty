/**
 * Shipping quote + label stub.
 * POST /shipping/quote  { address }
 * POST /shipping/shipments { orderId, address, phone }
 *
 * App: EXPO_PUBLIC_SHIPPING_API_URL=https://<project>.supabase.co/functions/v1/shipping
 */

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '');

  try {
    const body = await req.json().catch(() => ({}));

    if (path.endsWith('/quote') || body?.action === 'quote') {
      const carrierUrl = Deno.env.get('COURIER_API_URL');
      if (carrierUrl) {
        const res = await fetch(`${carrierUrl}/quote`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${Deno.env.get('COURIER_API_KEY') || ''}`,
          },
          body: JSON.stringify(body),
        });
        if (res.ok) {
          return json(await res.json());
        }
      }
      return json({
        fee: Number(Deno.env.get('DEFAULT_SHIP_FEE') || 5),
        etaDays: Deno.env.get('DEFAULT_ETA') || '2–4',
        carrier: Deno.env.get('DEFAULT_CARRIER') || 'Local courier',
        service: 'standard',
      });
    }

    if (path.endsWith('/shipments') || body?.action === 'ship') {
      const carrierUrl = Deno.env.get('COURIER_API_URL');
      if (carrierUrl) {
        const res = await fetch(`${carrierUrl}/shipments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${Deno.env.get('COURIER_API_KEY') || ''}`,
          },
          body: JSON.stringify(body),
        });
        if (res.ok) return json(await res.json());
      }
      // No courier — admin attaches tracking later
      return json({
        carrier: Deno.env.get('DEFAULT_CARRIER') || 'Local courier',
        trackingNumber: null,
        trackingUrl: null,
      });
    }

    return json({ ok: false, message: 'Use /quote or /shipments' }, 404);
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'shipping failed',
    }, 500);
  }
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}
