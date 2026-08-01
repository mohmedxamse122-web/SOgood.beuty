import { isShippingApiConfigured, SHIPPING } from './config';

export type ShippingQuote = {
  fee: number;
  etaDays: string;
  carrier: string;
  service: string;
};

export type TrackingInfo = {
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
};

/** Quote shipping — local flat rate until a courier API is configured */
export async function quoteShipping(input: {
  address: string;
  freeShippingCoupon?: boolean;
}): Promise<ShippingQuote> {
  if (input.freeShippingCoupon) {
    return { fee: 0, etaDays: SHIPPING.etaDays, carrier: 'SO GOOD', service: 'free' };
  }

  if (isShippingApiConfigured) {
    try {
      const base = SHIPPING.apiUrl.replace(/\/$/, '');
      const res = await fetch(`${base}/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: input.address, action: 'quote' }),
      });
      if (res.ok) {
        const json = (await res.json()) as ShippingQuote;
        return json;
      }
    } catch {
      // fall through
    }
  }

  return {
    fee: SHIPPING.defaultFee,
    etaDays: SHIPPING.etaDays,
    carrier: 'Local courier',
    service: 'standard',
  };
}

export function trackingUrlFor(carrier: string, trackingNumber: string): string {
  const c = carrier.toLowerCase();
  const n = encodeURIComponent(trackingNumber);
  if (c.includes('dhl')) return `https://www.dhl.com/en/express/tracking.html?AWB=${n}`;
  if (c.includes('ups')) return `https://www.ups.com/track?tracknum=${n}`;
  return `https://www.google.com/search?q=${encodeURIComponent(`${carrier} ${trackingNumber}`)}`;
}

export async function createShipment(input: {
  orderId: string;
  address: string;
  phone: string;
}): Promise<TrackingInfo> {
  if (isShippingApiConfigured) {
    try {
      const base = SHIPPING.apiUrl.replace(/\/$/, '');
      const res = await fetch(`${base}/shipments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, action: 'ship' }),
      });
      if (res.ok) return (await res.json()) as TrackingInfo;
    } catch {
      // fall through
    }
  }
  // Manual / admin will set tracking later
  return {
    carrier: 'Local courier',
    trackingNumber: undefined,
    trackingUrl: undefined,
  };
}
