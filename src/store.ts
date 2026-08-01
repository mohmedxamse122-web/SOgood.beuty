import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Product, PRODUCTS } from './data/products';
import { CLINIC_TODAY, VisitIntake, VisitTicket, makeTicketCode } from './data/clinic';
import { HELPER_STEPS } from './helper/steps';
import { DEFAULT_LANG } from './i18n';
import type { Lang } from './i18n/dictionaries';
import {
  clinicWaitingCount,
  saveOrderCloud,
  saveVisitTicketCloud,
  updateOrderCloud,
} from './lib/cloud';
import { signOutCloud } from './lib/auth';
import { SHIPPING } from './lib/config';
import {
  queueCartWishlistSync,
  syncCartPricing,
} from './lib/cartWishlist';
import { isCloudMode, isDemoMode } from './lib/backendMode';
import {
  adminUpdateOrderCloud,
  normalizeStatus,
  nextFulfillmentStatus,
  placeOrderCloud,
  statusIndexFor,
  validateDemoStock,
  cartToLineItems,
  linesToCartSnapshot,
} from './lib/orders';
import { createShipment } from './lib/shipping';
import { dispatchOrderNotify } from './lib/notifications';
import { awardDemoDeliveredPoints } from './lib/rewards';
import { pushDemoNotification } from './lib/notificationInbox';

export type CartItem = { product: Product; qty: number };

export type User = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role?: 'customer' | 'admin';
  points?: number;
};

export type Address = {
  id: string;
  label: string;
  line: string;
  phone: string;
  isDefault?: boolean;
};

export type OrderLineItem = {
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
  image?: string;
  lineTotal?: number;
};

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded'
  /** @deprecated legacy */
  | 'Order Received'
  | 'Preparing';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  /** @deprecated use pending for COD */
  | 'cod';

export type Order = {
  id: string;
  createdAt: string;
  updatedAt?: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  address: string;
  phone: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentRef?: string;
  status: OrderStatus;
  statusIndex: number;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  customerName?: string;
  couponCode?: string;
  notes?: string;
};

export type Settings = {
  notifications: boolean;
  darkMode: boolean;
  language: Lang;
};

type AppState = {
  hasOnboarded: boolean;
  hasSeenHelper: boolean;
  helperOpen: boolean;
  helperStep: number;
  user: User | null;
  cart: CartItem[];
  wishlistIds: string[];
  orders: Order[];
  addresses: Address[];
  couponCode: string | null;
  settings: Settings;
  visitTicket: VisitTicket | null;
  catalog: Product[];
  setOnboarded: () => void;
  openHelper: () => void;
  nextHelperStep: () => void;
  skipHelper: () => void;
  completeHelper: () => void;
  login: (user: User) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  setCatalog: (products: Product[]) => void;
  setCart: (cart: CartItem[]) => void;
  setWishlistIds: (ids: string[]) => void;
  addToCart: (product: Product) => void;
  updateQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  cartSubtotal: () => number;
  cartDiscount: () => number;
  cartTotal: () => number;
  placeOrder: (input: {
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
  }) => Promise<{ ok: true; id: string } | { ok: false; message: string }>;
  /** After Edge finalize-checkout succeeds — clear cart + merge order locally */
  commitCloudOrder: (order: Order) => void;
  getOrder: (id: string) => Order | undefined;
  setOrderStatus: (id: string, status: OrderStatus, note?: string) => Promise<void>;
  advanceOrderStatus: (id: string) => void;
  setOrderTracking: (
    id: string,
    tracking: { carrier?: string; trackingNumber?: string; trackingUrl?: string }
  ) => void;
  mergeOrders: (orders: Order[]) => void;
  setOrders: (orders: Order[]) => void;
  setAddresses: (addresses: Address[]) => void;
  addAddress: (address: Omit<Address, 'id'> & { id?: string }) => void;
  updateAddress: (id: string, patch: Partial<Omit<Address, 'id'>>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  claimFreeVisitTicket: (intake: VisitIntake) => Promise<VisitTicket>;
  clearVisitTicket: () => void;
};

const SHIPPING_FEE = SHIPPING.defaultFee;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasOnboarded: false,
      hasSeenHelper: false,
      helperOpen: false,
      helperStep: 0,
      user: null,
      cart: [],
      wishlistIds: [],
      orders: [],
      addresses: [],
      couponCode: null,
      settings: { notifications: true, darkMode: false, language: DEFAULT_LANG },
      visitTicket: null,
      catalog: PRODUCTS,
      setOnboarded: () => set({ hasOnboarded: true }),
      openHelper: () => set({ helperOpen: true, helperStep: 0 }),
      nextHelperStep: () => {
        const next = get().helperStep + 1;
        if (next >= HELPER_STEPS.length) {
          set({ helperOpen: false, helperStep: 0, hasSeenHelper: true });
          return;
        }
        set({ helperStep: next });
      },
      skipHelper: () => set({ helperOpen: false, helperStep: 0, hasSeenHelper: true }),
      completeHelper: () => set({ helperOpen: false, helperStep: 0, hasSeenHelper: true }),
      login: (user) => set({ user }),
      updateUser: (patch) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...patch } });
      },
      logout: () => {
        void signOutCloud();
        set({ user: null });
      },
      setCatalog: (products) =>
        set({
          catalog: products,
          cart: syncCartPricing(get().cart, products),
        }),
      setCart: (cart) => set({ cart: syncCartPricing(cart, get().catalog) }),
      setWishlistIds: (ids) => set({ wishlistIds: Array.from(new Set(ids)) }),
      addToCart: (product) => {
        const cart = [...get().cart];
        const idx = cart.findIndex((c) => c.product.id === product.id);
        if (idx >= 0) cart[idx] = { ...cart[idx], qty: Math.min(99, cart[idx].qty + 1) };
        else cart.push({ product, qty: 1 });
        set({ cart });
        queueCartWishlistSync();
      },
      updateQty: (id, qty) => {
        if (qty <= 0) {
          set({ cart: get().cart.filter((c) => c.product.id !== id) });
          queueCartWishlistSync();
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.product.id === id ? { ...c, qty: Math.min(99, qty) } : c
          ),
        });
        queueCartWishlistSync();
      },
      removeFromCart: (id) => {
        set({ cart: get().cart.filter((c) => c.product.id !== id) });
        queueCartWishlistSync();
      },
      clearCart: () => {
        set({ cart: [], couponCode: null });
        queueCartWishlistSync();
      },
      toggleWishlist: (id) => {
        const ids = get().wishlistIds;
        set({
          wishlistIds: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
        });
        queueCartWishlistSync();
      },
      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase();
        if (normalized === 'SOGOOD10') {
          set({ couponCode: normalized });
          return { ok: true, message: '10% off applied.' };
        }
        if (normalized === 'FREESHIP') {
          set({ couponCode: normalized });
          return { ok: true, message: 'Free shipping applied.' };
        }
        return { ok: false, message: 'Invalid coupon. Try SOGOOD10 or FREESHIP.' };
      },
      clearCoupon: () => set({ couponCode: null }),
      cartSubtotal: () => get().cart.reduce((sum, c) => sum + c.product.price * c.qty, 0),
      cartDiscount: () => {
        const subtotal = get().cartSubtotal();
        if (get().couponCode === 'SOGOOD10') return +(subtotal * 0.1).toFixed(2);
        return 0;
      },
      cartTotal: () => {
        const subtotal = get().cartSubtotal();
        if (!subtotal) return 0;
        const shipping = get().couponCode === 'FREESHIP' ? 0 : SHIPPING_FEE;
        return +(subtotal - get().cartDiscount() + shipping).toFixed(2);
      },
      placeOrder: async ({
        address,
        phone,
        paymentMethod,
        paymentStatus = 'pending',
        paymentRef,
        carrier,
        shippingFee,
        orderId,
        idempotencyKey,
        notes,
      }) => {
        const cart = get().cart;
        if (!cart.length) return { ok: false, message: 'Your cart is empty.' };

        const stockErr = validateDemoStock(cart);
        if (stockErr) {
          return { ok: false, message: stockErr };
        }

        const subtotal = get().cartSubtotal();
        const discount = get().cartDiscount();
        const shipping =
          shippingFee !== undefined
            ? shippingFee
            : !cart.length || get().couponCode === 'FREESHIP'
              ? 0
              : SHIPPING_FEE;
        const user = get().user;
        const id = orderId || `SG-${1000 + Math.floor(Math.random() * 9000)}`;
        const key = idempotencyKey || id;

        if (isCloudMode() && user?.id) {
          const result = await placeOrderCloud({
            address,
            phone,
            paymentMethod,
            paymentStatus,
            paymentRef,
            carrier,
            shippingFee: shipping,
            orderId: id,
            idempotencyKey: key,
            notes,
            customerName: user.name,
            couponCode: get().couponCode,
            discount,
            cart,
            userId: user.id,
            userEmail: user.email,
          });
          if (!result.ok) return result;

          set({
            orders: [result.order, ...get().orders.filter((o) => o.id !== result.order.id)],
            cart: [],
            couponCode: null,
          });
          queueCartWishlistSync();

          // Refresh catalog stock from cloud products when possible
          return { ok: true, id: result.order.id };
        }

        // Demo / local
        const lines = cartToLineItems(cart);
        // Decrement local catalog stock
        const catalog = get().catalog.map((p) => {
          const line = cart.find((c) => c.product.id === p.id);
          if (!line || p.stockQty == null) return p;
          const nextQty = Math.max(0, p.stockQty - line.qty);
          return { ...p, stockQty: nextQty, inStock: nextQty > 0 };
        });

        let order: Order = {
          id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          items: linesToCartSnapshot(lines),
          subtotal,
          shipping,
          discount,
          total: +(subtotal - discount + shipping).toFixed(2),
          address,
          phone,
          paymentMethod,
          paymentStatus,
          paymentRef,
          status: 'Pending',
          statusIndex: 0,
          carrier,
          customerName: user?.name,
          couponCode: get().couponCode || undefined,
          notes,
        };

        set({
          orders: [order, ...get().orders],
          cart: [],
          couponCode: null,
          catalog,
        });

        try {
          const ship = await createShipment({ orderId: id, address, phone });
          if (ship.carrier || ship.trackingNumber) {
            order = {
              ...order,
              carrier: ship.carrier || order.carrier,
              trackingNumber: ship.trackingNumber,
              trackingUrl: ship.trackingUrl,
            };
            set({
              orders: get().orders.map((o) => (o.id === id ? order : o)),
            });
          }
        } catch {
          // ignore
        }
        await saveOrderCloud(order, user?.email, user?.id);
        return { ok: true, id };
      },
      commitCloudOrder: (order) => {
        set({
          orders: [order, ...get().orders.filter((o) => o.id !== order.id)],
          cart: [],
          couponCode: null,
        });
        queueCartWishlistSync();
      },
      getOrder: (id) => get().orders.find((o) => o.id === id),
      setOrders: (orders) => set({ orders }),
      setOrderStatus: async (id, status, note) => {
        const normalized = normalizeStatus(status);
        const prev = get().orders.find((o) => o.id === id);
        if (isCloudMode()) {
          const result = await adminUpdateOrderCloud({
            orderId: id,
            status: normalized,
            note: note || null,
          });
          if (!result.ok) return;
          if (result.notify) void dispatchOrderNotify(result.notify);
          if (result.rewards?.points && result.rewards.points > 0) {
            const u = get().user;
            if (u) {
              set({
                user: {
                  ...u,
                  points: (u.points ?? 0) + Number(result.rewards.points),
                },
              });
            }
          }
        }
        set({
          orders: get().orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status: normalized,
                  statusIndex: statusIndexFor(normalized),
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
        });
        const updated = get().orders.find((o) => o.id === id);
        if (updated && !isCloudMode()) {
          void updateOrderCloud(updated);
          if (isDemoMode() && prev && normalizeStatus(prev.status) !== normalized) {
            void pushDemoNotification({
              title: 'Order update',
              body: `Order ${id} is now ${normalized}`,
              type: 'order_status',
              orderId: id,
              data: { screen: 'track', orderId: id, status: normalized },
            });
            if (normalized === 'Delivered') {
              void awardDemoDeliveredPoints(id, updated.total).then((awarded) => {
                if (awarded.points > 0) {
                  const u = get().user;
                  if (u) {
                    set({
                      user: { ...u, points: (u.points ?? 0) + awarded.points },
                    });
                  }
                }
              });
            }
          }
        }
      },
      advanceOrderStatus: (id) => {
        const current = get().orders.find((o) => o.id === id);
        if (!current) return;
        const next = nextFulfillmentStatus(normalizeStatus(current.status));
        if (!next) return;
        void get().setOrderStatus(id, next);
      },
      setOrderTracking: (id, tracking) => {
        let updated: Order | undefined;
        set({
          orders: get().orders.map((o) => {
            if (o.id !== id) return o;
            updated = { ...o, ...tracking, updatedAt: new Date().toISOString() };
            return updated;
          }),
        });
        if (updated) {
          if (isCloudMode()) {
            void adminUpdateOrderCloud({
              orderId: id,
              trackingNumber: tracking.trackingNumber ?? null,
              trackingUrl: tracking.trackingUrl ?? null,
              carrier: tracking.carrier ?? null,
            });
          } else {
            void updateOrderCloud(updated);
          }
        }
      },
      mergeOrders: (remote) => {
        const local = get().orders;
        const map = new Map<string, Order>();
        [...remote, ...local].forEach((o) => {
          const normalized = {
            ...o,
            status: normalizeStatus(o.status),
            statusIndex: statusIndexFor(o.status),
          };
          const prev = map.get(normalized.id);
          if (
            !prev ||
            (prev.updatedAt || prev.createdAt) < (normalized.updatedAt || normalized.createdAt) ||
            prev.statusIndex < normalized.statusIndex
          ) {
            map.set(normalized.id, normalized);
          }
        });
        set({
          orders: Array.from(map.values()).sort((a, b) =>
            a.createdAt < b.createdAt ? 1 : -1
          ),
        });
      },
      setAddresses: (addresses) => set({ addresses }),
      addAddress: (address) => {
        const list = get().addresses;
        const isDefault = address.isDefault || list.length === 0;
        const next: Address = {
          id: address.id || `addr-${Date.now()}`,
          label: address.label,
          line: address.line,
          phone: address.phone,
          isDefault,
        };
        const rest = isDefault
          ? list.map((a) => ({ ...a, isDefault: false }))
          : list;
        set({ addresses: [next, ...rest] });
      },
      updateAddress: (id, patch) => {
        let list = get().addresses.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        );
        if (patch.isDefault) {
          list = list.map((a) => ({ ...a, isDefault: a.id === id }));
        }
        set({ addresses: list });
      },
      removeAddress: (id) => {
        const remaining = get().addresses.filter((a) => a.id !== id);
        if (remaining.length && !remaining.some((a) => a.isDefault)) {
          remaining[0] = { ...remaining[0], isDefault: true };
        }
        set({ addresses: remaining });
      },
      setDefaultAddress: (id) => {
        set({
          addresses: get().addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        });
      },
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
      claimFreeVisitTicket: async (intake) => {
        let waitingAhead: number = CLINIC_TODAY.waitingNow;
        try {
          waitingAhead = await clinicWaitingCount();
        } catch {
          // keep demo count
        }
        const ticket: VisitTicket = {
          code: makeTicketCode(),
          free: true,
          createdAt: new Date().toISOString(),
          intake,
          waitingAhead,
          position: waitingAhead + 1,
        };
        set({ visitTicket: ticket });
        const user = get().user;
        void saveVisitTicketCloud(ticket, user?.email, user?.id);
        return ticket;
      },
      clearVisitTicket: () => set({ visitTicket: null }),
    }),
    {
      name: 'sogood-store',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        // Prefer seeded PRODUCTS so demo catalog isn't stuck on empty persist
        const catalog = PRODUCTS.length
          ? PRODUCTS
          : p.catalog?.length
            ? p.catalog
            : current.catalog;
        const validIds = new Set(
          (catalog.length ? catalog : PRODUCTS).map((x) => x.id)
        );
        const cart = (p.cart ?? current.cart).filter((c) =>
          validIds.size ? validIds.has(c.product.id) : true
        );
        const wishlistIds = (p.wishlistIds ?? current.wishlistIds).filter((id) =>
          validIds.size ? validIds.has(id) : true
        );
        const orders = (p.orders ?? current.orders).map((o) => ({
          ...o,
          paymentStatus: o.paymentStatus ?? ('pending' as PaymentStatus),
        }));
        const addresses = (p.addresses ?? current.addresses).map((a) => ({
          ...a,
          isDefault: Boolean(a.isDefault),
        }));
        if (addresses.length && !addresses.some((a) => a.isDefault)) {
          addresses[0] = { ...addresses[0], isDefault: true };
        }
        return {
          ...current,
          ...p,
          cart,
          wishlistIds,
          orders,
          addresses,
          visitTicket: p.visitTicket ?? current.visitTicket,
          catalog,
          hasSeenHelper: p.hasSeenHelper ?? current.hasSeenHelper,
          helperOpen: false,
          helperStep: 0,
          settings: {
            notifications: p.settings?.notifications ?? current.settings.notifications,
            darkMode: false,
            language: (p.settings?.language as Lang) || DEFAULT_LANG,
          },
          couponCode: cart.length ? p.couponCode ?? null : null,
        };
      },
    }
  )
);

export { SHIPPING_FEE };
