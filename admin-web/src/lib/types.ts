export type Profile = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  role: string | null;
  points: number | null;
  created_at?: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  category: string;
  brand: string | null;
  description: string | null;
  short_description: string | null;
  image: string;
  images: string[] | null;
  in_stock: boolean;
  stock_qty: number | null;
  sku: string | null;
  archived: boolean;
  featured: boolean | null;
  best_seller: boolean | null;
  new_arrival: boolean | null;
  updated_at?: string;
};

export type Category = {
  id: string;
  name: string;
  image: string;
  sort_order: number;
  active: boolean;
};

export type Order = {
  id: string;
  user_id: string | null;
  user_email: string | null;
  customer_name: string | null;
  created_at: string;
  updated_at: string | null;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  address: string;
  phone: string;
  payment_method: string;
  payment_status: string;
  payment_ref: string | null;
  status: string;
  status_index: number;
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  notes: string | null;
  coupon_code: string | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  qty: number;
  line_total: number;
  image: string;
};

export type Payment = {
  id: string;
  user_id: string;
  order_id: string | null;
  provider: string;
  method: string;
  status: string;
  amount: number;
  currency: string;
  provider_ref: string | null;
  last4: string | null;
  brand: string | null;
  created_at: string;
  updated_at: string | null;
  error_message: string | null;
};

export type DashboardStats = {
  orders_today?: number;
  revenue_paid?: number;
  revenue_7d?: number;
  orders_7d?: number;
  pending_orders?: number;
  low_stock?: number;
  customers?: number;
  payments_paid?: number;
  open_support?: number;
  pending_reviews?: number;
  active_coupons?: number;
  push_tokens?: number;
  orders_by_status?: Record<string, number>;
  revenue_by_day?: Array<{ day: string; revenue: number; orders: number }>;
  ok?: boolean;
  message?: string;
};

export type Coupon = {
  code: string;
  kind: 'percent' | 'fixed' | 'free_ship';
  value: number;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  max_redemptions: number | null;
  created_at: string;
};

export type Review = {
  id: string;
  product_id: string;
  user_id: string | null;
  rating: number;
  title: string | null;
  body: string;
  approved: boolean;
  created_at: string;
};

export type SupportTicket = {
  id: string;
  user_id: string | null;
  email: string | null;
  subject: string;
  body: string;
  status: 'open' | 'pending' | 'closed';
  created_at: string;
  updated_at: string;
};

export type ActivityLog = {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  meta: Record<string, unknown>;
  created_at: string;
};

export type NotificationCampaign = {
  id: string;
  created_by: string | null;
  title: string;
  body: string;
  audience: 'all' | 'user';
  target_user_id: string | null;
  status: 'draft' | 'queued' | 'sent' | 'failed';
  sent_count: number;
  error_message: string | null;
  created_at: string;
  sent_at: string | null;
};

export type RewardsLedgerRow = {
  id: string;
  user_id: string;
  points: number;
  reason: string;
  order_id: string | null;
  created_at: string;
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Refunded',
] as const;
