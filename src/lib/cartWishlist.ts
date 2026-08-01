/**
 * Cart & wishlist cloud sync (Milestone 4).
 * Demo: Zustand + AsyncStorage only.
 * Cloud: RLS-backed cart_items / wishlist_items with debounced push + login merge.
 */
import type { Product } from '../data/products';
import type { CartItem } from '../store';
import { useAppStore } from '../store';
import { isCloudMode } from './backendMode';
import { getSupabase } from './supabase';

const DEBOUNCE_MS = 650;
const MAX_QTY = 99;

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'ok';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let syncGeneration = 0;
let lastError: string | null = null;
let status: SyncStatus = 'idle';
const listeners = new Set<(s: SyncStatus) => void>();

export function getCartWishlistSyncStatus(): SyncStatus {
  return status;
}

export function getCartWishlistSyncError(): string | null {
  return lastError;
}

export function subscribeCartWishlistSync(fn: (s: SyncStatus) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function setStatus(next: SyncStatus) {
  status = next;
  listeners.forEach((fn) => fn(next));
}

function canSyncCloud(): boolean {
  return isCloudMode() && Boolean(useAppStore.getState().user?.id) && Boolean(getSupabase());
}

export function resolveProduct(
  productId: string,
  catalog: Product[],
  fallback?: Product
): Product | null {
  return catalog.find((p) => p.id === productId) || fallback || null;
}

/** Prefer live catalog price/stock while keeping line items intact */
export function syncCartPricing(cart: CartItem[], catalog: Product[]): CartItem[] {
  if (!catalog.length) return cart;
  const map = new Map(catalog.map((p) => [p.id, p]));
  return cart.map((line) => {
    const fresh = map.get(line.product.id);
    if (!fresh) return line;
    return { product: fresh, qty: Math.min(MAX_QTY, Math.max(1, line.qty)) };
  });
}

export function mergeCartLines(
  local: CartItem[],
  remote: { productId: string; qty: number }[],
  catalog: Product[]
): CartItem[] {
  const qtyById = new Map<string, number>();
  const productById = new Map<string, Product>();

  for (const line of local) {
    qtyById.set(line.product.id, (qtyById.get(line.product.id) || 0) + line.qty);
    productById.set(line.product.id, line.product);
  }
  for (const row of remote) {
    qtyById.set(row.productId, (qtyById.get(row.productId) || 0) + row.qty);
  }

  const merged: CartItem[] = [];
  for (const [id, qty] of qtyById) {
    const product = resolveProduct(id, catalog, productById.get(id));
    if (!product) continue;
    merged.push({ product, qty: Math.min(MAX_QTY, Math.max(1, qty)) });
  }
  return merged;
}

export function mergeWishlistIds(local: string[], remote: string[]): string[] {
  return Array.from(new Set([...local, ...remote]));
}

export async function fetchCartCloud(): Promise<{ productId: string; qty: number }[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('cart_items').select('product_id, qty');
  if (error) {
    lastError = error.message;
    return null;
  }
  return (data || []).map((r) => ({
    productId: String(r.product_id),
    qty: Math.max(1, Number(r.qty) || 1),
  }));
}

export async function fetchWishlistCloud(): Promise<string[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('wishlist_items').select('product_id');
  if (error) {
    lastError = error.message;
    return null;
  }
  return (data || []).map((r) => String(r.product_id));
}

async function pushCartCloud(
  userId: string,
  cart: CartItem[]
): Promise<{ ok: true } | { ok: false; message: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Supabase not configured' };

  const desired = cart.map((c) => ({
    user_id: userId,
    product_id: c.product.id,
    qty: Math.min(MAX_QTY, Math.max(1, c.qty)),
    updated_at: new Date().toISOString(),
  }));

  const { data: existing, error: readErr } = await sb
    .from('cart_items')
    .select('product_id')
    .eq('user_id', userId);
  if (readErr) return { ok: false, message: readErr.message };

  const desiredIds = new Set(desired.map((d) => d.product_id));
  const toDelete = (existing || [])
    .map((r) => String(r.product_id))
    .filter((id) => !desiredIds.has(id));

  if (toDelete.length) {
    const { error } = await sb
      .from('cart_items')
      .delete()
      .eq('user_id', userId)
      .in('product_id', toDelete);
    if (error) return { ok: false, message: error.message };
  }

  if (desired.length) {
    const { error } = await sb.from('cart_items').upsert(desired, {
      onConflict: 'user_id,product_id',
    });
    if (error) return { ok: false, message: error.message };
  }

  return { ok: true };
}

async function pushWishlistCloud(
  userId: string,
  ids: string[]
): Promise<{ ok: true } | { ok: false; message: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Supabase not configured' };

  const unique = Array.from(new Set(ids));
  const { data: existing, error: readErr } = await sb
    .from('wishlist_items')
    .select('product_id')
    .eq('user_id', userId);
  if (readErr) return { ok: false, message: readErr.message };

  const desired = new Set(unique);
  const toDelete = (existing || [])
    .map((r) => String(r.product_id))
    .filter((id) => !desired.has(id));

  if (toDelete.length) {
    const { error } = await sb
      .from('wishlist_items')
      .delete()
      .eq('user_id', userId)
      .in('product_id', toDelete);
    if (error) return { ok: false, message: error.message };
  }

  const existingSet = new Set((existing || []).map((r) => String(r.product_id)));
  const toInsert = unique
    .filter((id) => !existingSet.has(id))
    .map((product_id) => ({ user_id: userId, product_id }));

  if (toInsert.length) {
    const { error } = await sb.from('wishlist_items').insert(toInsert);
    if (error) return { ok: false, message: error.message };
  }

  return { ok: true };
}

export async function flushCartWishlistSync(): Promise<void> {
  if (!canSyncCloud()) {
    setStatus('idle');
    return;
  }
  const state = useAppStore.getState();
  const userId = state.user?.id;
  if (!userId) return;

  const gen = ++syncGeneration;
  setStatus('syncing');
  lastError = null;

  const cartResult = await pushCartCloud(userId, state.cart);
  if (gen !== syncGeneration) return;
  if (!cartResult.ok) {
    lastError = cartResult.message;
    setStatus('error');
    return;
  }

  const wishResult = await pushWishlistCloud(userId, state.wishlistIds);
  if (gen !== syncGeneration) return;
  if (!wishResult.ok) {
    lastError = wishResult.message;
    setStatus('error');
    return;
  }

  setStatus('ok');
}

/** Debounced push after local edits (cloud + signed-in only). */
export function queueCartWishlistSync() {
  if (!canSyncCloud()) return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void flushCartWishlistSync();
  }, DEBOUNCE_MS);
}

/**
 * On login / session restore: merge guest/local with cloud, then push merged truth.
 */
export async function mergeGuestCartWishlistOnLogin(): Promise<{
  ok: boolean;
  message?: string;
}> {
  if (!canSyncCloud()) return { ok: true };

  const state = useAppStore.getState();
  const userId = state.user?.id;
  if (!userId) return { ok: true };

  setStatus('syncing');
  const [remoteCart, remoteWish] = await Promise.all([fetchCartCloud(), fetchWishlistCloud()]);

  if (remoteCart === null && remoteWish === null && lastError) {
    setStatus('error');
    return { ok: false, message: lastError };
  }

  const catalog = state.catalog;
  const mergedCart = mergeCartLines(state.cart, remoteCart || [], catalog);
  const mergedWish = mergeWishlistIds(state.wishlistIds, remoteWish || []).filter((id) =>
    catalog.some((p) => p.id === id)
  );

  useAppStore.getState().setCart(mergedCart);
  useAppStore.getState().setWishlistIds(mergedWish);

  const cartResult = await pushCartCloud(userId, mergedCart);
  if (!cartResult.ok) {
    lastError = cartResult.message;
    setStatus('error');
    return { ok: false, message: cartResult.message };
  }
  const wishResult = await pushWishlistCloud(userId, mergedWish);
  if (!wishResult.ok) {
    lastError = wishResult.message;
    setStatus('error');
    return { ok: false, message: wishResult.message };
  }

  setStatus('ok');
  return { ok: true };
}
