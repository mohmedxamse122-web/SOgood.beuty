/**
 * Orders — create, fetch, admin update (Milestone 5).
 * Cloud: place_order RPC (atomic stock + items). Demo: local store + stockQty.
 */
import type { CartItem, Order, OrderLineItem, OrderStatus, PaymentStatus } from '../store';
import { isCloudMode } from './backendMode';
import { getSupabase } from './supabase';
import { createShipment } from './shipping';

function normalizePaymentStatus(status: string): PaymentStatus {
  if (status === 'cod') return 'pending';
  if (
    status === 'pending' ||
    status === 'processing' ||
    status === 'paid' ||
    status === 'failed' ||
    status === 'cancelled' ||
    status === 'refunded'
  ) {
    return status;
  }
  return 'pending';
}

export const FULFILLMENT_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const TERMINAL_STATUSES: OrderStatus[] = ['Cancelled', 'Refunded'];

export type PlaceOrderInput = {
  address: string;
  phone: string;
  paymentMethod: string;
  paymentStatus?: PaymentStatus;
  paymentRef?: string;
  carrier?: string;
  shippingFee?: number;
  orderId?: string;
  idempotencyKey?: string;
  notes?: string;
  customerName?: string;
  couponCode?: string | null;
  discount?: number;
  cart: CartItem[];
  userId?: string;
  userEmail?: string;
};

export type PlaceOrderResult =
  | { ok: true; order: Order; idempotent?: boolean }
  | { ok: false; message: string };

export type OrderEvent = {
  id: string;
  status: string;
  note: string;
  createdAt: string;
};

export function statusIndexFor(status: string): number {
  const normalized = normalizeStatus(status);
  const idx = FULFILLMENT_STEPS.indexOf(normalized as OrderStatus);
  if (idx >= 0) return idx;
  if (normalized === 'Cancelled' || normalized === 'Refunded') return -1;
  return 0;
}

export function normalizeStatus(status: string): OrderStatus {
  switch (status) {
    case 'Order Received':
      return 'Pending';
    case 'Preparing':
      return 'Processing';
    case 'Pending':
    case 'Confirmed':
    case 'Processing':
    case 'Shipped':
    case 'Out for Delivery':
    case 'Delivered':
    case 'Cancelled':
    case 'Refunded':
      return status;
    default:
      return 'Pending';
  }
}

export function nextFulfillmentStatus(current: OrderStatus): OrderStatus | null {
  const idx = FULFILLMENT_STEPS.indexOf(normalizeStatus(current));
  if (idx < 0 || idx >= FULFILLMENT_STEPS.length - 1) return null;
  return FULFILLMENT_STEPS[idx + 1];
}

export function cartToLineItems(cart: CartItem[]): OrderLineItem[] {
  return cart.map((c) => ({
    productId: c.product.id,
    name: c.product.name,
    unitPrice: c.product.price,
    qty: c.qty,
    image: c.product.image,
    lineTotal: +(c.product.price * c.qty).toFixed(2),
  }));
}

export function linesToCartSnapshot(lines: OrderLineItem[]): CartItem[] {
  return lines.map((line) => ({
    qty: line.qty,
    product: {
      id: line.productId,
      name: line.name,
      price: line.unitPrice,
      category: 'Ordered',
      rating: 0,
      reviews: 0,
      description: '',
      ingredients: '',
      benefits: '',
      directions: '',
      inStock: true,
      concerns: [],
      skinTypes: ['all'],
      image: line.image || '',
      accent: '#F5F3EF',
    },
  }));
}

function mapOrderRow(row: Record<string, unknown>, lines?: OrderLineItem[]): Order {
  const status = normalizeStatus(String(row.status ?? 'Pending'));
  const itemsJson = row.items;
  let items: CartItem[] = [];
  if (lines?.length) {
    items = linesToCartSnapshot(lines);
  } else if (Array.isArray(itemsJson)) {
    items = (itemsJson as Record<string, unknown>[]).map((raw) => {
      const product = (raw.product as Record<string, unknown>) || raw;
      const unit =
        raw.unit_price != null
          ? Number(raw.unit_price)
          : Number((product as { price?: number }).price ?? raw.price ?? 0);
      const qty = Number(raw.qty ?? 1);
      const id = String(
        raw.product_id || (product as { id?: string }).id || `line-${Math.random()}`
      );
      const name = String(
        raw.name || raw.product_name || (product as { name?: string }).name || 'Item'
      );
      const image = String(
        raw.image || (product as { image?: string }).image || ''
      );
      return {
        qty,
        product: {
          id,
          name,
          price: unit,
          category: String((product as { category?: string }).category || 'Ordered'),
          rating: 0,
          reviews: 0,
          description: '',
          ingredients: '',
          benefits: '',
          directions: '',
          inStock: true,
          concerns: [],
          skinTypes: ['all'],
          image,
          accent: '#F5F3EF',
        },
      };
    });
  }

  return {
    id: String(row.id),
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    items,
    subtotal: Number(row.subtotal ?? 0),
    shipping: Number(row.shipping ?? 0),
    discount: Number(row.discount ?? 0),
    total: Number(row.total ?? 0),
    address: String(row.address ?? ''),
    phone: String(row.phone ?? ''),
    paymentMethod: String(row.payment_method ?? row.paymentMethod ?? ''),
    paymentStatus: normalizePaymentStatus(
      String(row.payment_status ?? row.paymentStatus ?? 'pending')
    ),
    paymentRef: row.payment_ref ? String(row.payment_ref) : undefined,
    status,
    statusIndex:
      row.status_index != null ? Number(row.status_index) : statusIndexFor(status),
    carrier: row.carrier ? String(row.carrier) : undefined,
    trackingNumber: row.tracking_number
      ? String(row.tracking_number)
      : row.trackingNumber
        ? String(row.trackingNumber)
        : undefined,
    trackingUrl: row.tracking_url
      ? String(row.tracking_url)
      : row.trackingUrl
        ? String(row.trackingUrl)
        : undefined,
    customerName: row.customer_name ? String(row.customer_name) : undefined,
    couponCode: row.coupon_code ? String(row.coupon_code) : undefined,
    notes: row.notes ? String(row.notes) : undefined,
  };
}

export async function fetchOrderItemsCloud(orderId: string): Promise<OrderLineItem[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('order_items')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return data.map((r) => ({
    productId: String(r.product_id ?? ''),
    name: String(r.product_name),
    unitPrice: Number(r.unit_price),
    qty: Number(r.qty),
    image: String(r.image ?? ''),
    lineTotal: Number(r.line_total),
  }));
}

export async function fetchOrderEventsCloud(orderId: string): Promise<OrderEvent[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('order_events')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    status: String(r.status),
    note: String(r.note ?? ''),
    createdAt: String(r.created_at),
  }));
}

export async function fetchMyOrdersCloud(): Promise<Order[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return null;

  const orders: Order[] = [];
  for (const row of data) {
    const lines = await fetchOrderItemsCloud(String(row.id));
    orders.push(mapOrderRow(row as Record<string, unknown>, lines.length ? lines : undefined));
  }
  return orders;
}

export async function fetchAllOrdersAdminCloud(): Promise<Order[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error || !data) return [];
  const orders: Order[] = [];
  for (const row of data) {
    const lines = await fetchOrderItemsCloud(String(row.id));
    orders.push(mapOrderRow(row as Record<string, unknown>, lines.length ? lines : undefined));
  }
  return orders;
}

export async function placeOrderCloud(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const sb = getSupabase();
  if (!sb || !isCloudMode()) {
    return { ok: false, message: 'Cloud not configured' };
  }
  if (!input.userId) {
    return { ok: false, message: 'Sign in to place an order.' };
  }
  if (!input.cart.length) {
    return { ok: false, message: 'Your cart is empty.' };
  }

  const lines = cartToLineItems(input.cart);
  const shipping = input.shippingFee ?? 0;
  const discount = input.discount ?? 0;
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const total = +(subtotal - discount + shipping).toFixed(2);
  const orderId = input.orderId || `SG-${1000 + Math.floor(Math.random() * 9000)}`;
  const idempotencyKey = input.idempotencyKey || orderId;

  let carrier = input.carrier;
  let trackingNumber: string | undefined;
  let trackingUrl: string | undefined;
  try {
    const ship = await createShipment({
      orderId,
      address: input.address,
      phone: input.phone,
    });
    carrier = ship.carrier || carrier;
    trackingNumber = ship.trackingNumber;
    trackingUrl = ship.trackingUrl;
  } catch {
    // shipment quote is best-effort
  }

  const payload = {
    order_id: orderId,
    idempotency_key: idempotencyKey,
    address: input.address.trim(),
    phone: input.phone.trim(),
    customer_name: input.customerName || '',
    customer_email: input.userEmail || '',
    notes: input.notes || '',
    payment_method: input.paymentMethod,
    payment_status: input.paymentStatus || 'pending',
    payment_ref: input.paymentRef || '',
    coupon_code: input.couponCode || '',
    shipping,
    discount,
    carrier: carrier || '',
    tracking_number: trackingNumber || '',
    tracking_url: trackingUrl || '',
    items: lines.map((l) => ({
      product_id: l.productId,
      name: l.name,
      unit_price: l.unitPrice,
      qty: l.qty,
      image: l.image || '',
    })),
  };

  const { data, error } = await sb.rpc('place_order', { payload });
  if (error) {
    return { ok: false, message: friendlyOrderError(error.message) };
  }
  const result = data as {
    ok?: boolean;
    order_id?: string;
    message?: string;
    idempotent?: boolean;
    total?: number;
    subtotal?: number;
  };
  if (!result?.ok) {
    return { ok: false, message: friendlyOrderError(result?.message || 'Order failed') };
  }

  const serverSubtotal =
    result.subtotal != null ? Number(result.subtotal) : +subtotal.toFixed(2);
  const serverTotal = result.total != null ? Number(result.total) : total;

  const order: Order = {
    id: result.order_id || orderId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: linesToCartSnapshot(lines),
    subtotal: serverSubtotal,
    shipping,
    discount,
    total: serverTotal,
    address: input.address.trim(),
    phone: input.phone.trim(),
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus || 'pending',
    paymentRef: input.paymentRef,
    status: 'Pending',
    statusIndex: 0,
    carrier,
    trackingNumber,
    trackingUrl,
    customerName: input.customerName,
    couponCode: input.couponCode || undefined,
    notes: input.notes,
  };

  return { ok: true, order, idempotent: Boolean(result.idempotent) };
}

export async function adminUpdateOrderCloud(input: {
  orderId: string;
  status?: OrderStatus | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  carrier?: string | null;
  note?: string | null;
}): Promise<
  | {
      ok: true;
      notify?: {
        userId?: string;
        title?: string;
        body?: string;
        data?: Record<string, unknown>;
      } | null;
      rewards?: { ok?: boolean; points?: number; idempotent?: boolean } | null;
    }
  | { ok: false; message: string }
> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Cloud not configured' };
  const { data, error } = await sb.rpc('admin_update_order', {
    p_order_id: input.orderId,
    p_status: input.status ?? null,
    p_tracking_number: input.trackingNumber ?? null,
    p_tracking_url: input.trackingUrl ?? null,
    p_carrier: input.carrier ?? null,
    p_note: input.note ?? null,
  });
  if (error) return { ok: false, message: error.message };
  const result = data as {
    ok?: boolean;
    message?: string;
    notify?: {
      userId?: string;
      title?: string;
      body?: string;
      data?: Record<string, unknown>;
    } | null;
    rewards?: { ok?: boolean; points?: number; idempotent?: boolean } | null;
  };
  if (!result?.ok) return { ok: false, message: result?.message || 'Update failed' };
  return { ok: true, notify: result.notify, rewards: result.rewards };
}

export function friendlyOrderError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('insufficient_stock')) {
    return 'Not enough stock for one or more items. Update your cart and try again.';
  }
  if (m.includes('product_missing')) {
    return 'A product in your cart is no longer available.';
  }
  if (m.includes('auth_required')) {
    return 'Sign in to place an order.';
  }
  if (m.includes('empty_cart')) {
    return 'Your cart is empty.';
  }
  if (m.includes('admin_required')) {
    return 'Admin access required.';
  }
  return message || 'Could not place order. Please try again.';
}

/** Demo: validate stock against catalog copies in the cart lines. */
export function validateDemoStock(cart: CartItem[]): string | null {
  for (const line of cart) {
    const available = line.product.stockQty;
    if (available != null && line.qty > available) {
      return `${line.product.name} only has ${available} in stock.`;
    }
    if (line.product.inStock === false) {
      return `${line.product.name} is out of stock.`;
    }
  }
  return null;
}
