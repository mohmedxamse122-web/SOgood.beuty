/**
 * Product catalog — fetch, validate, admin CRUD (Milestone 3).
 * Demo: local PRODUCTS / store. Cloud: Supabase products + RLS.
 */
import * as ImagePicker from 'expo-image-picker';
import {
  PRODUCTS,
  SHOP_CATEGORIES,
  type Product,
  type ShopCategory,
} from '../data/products';
import { isCloudMode } from './backendMode';
import { getSupabase } from './supabase';

/** In-memory catalog for Demo Mode admin CRUD (survives until app restart). */
let demoCatalog: Product[] | null = null;

function getDemoCatalog(): Product[] {
  if (!demoCatalog) demoCatalog = PRODUCTS.map((p) => ({ ...p }));
  return demoCatalog;
}

function setDemoCatalog(next: Product[]) {
  demoCatalog = next;
}

export type ProductResult<T = Product> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export type ProductInput = {
  id?: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  category: string;
  brand?: string;
  shortDescription?: string;
  description: string;
  ingredients?: string;
  benefits?: string;
  directions?: string;
  warnings?: string;
  inStock?: boolean;
  stockQty?: number;
  sku?: string;
  tag?: string | null;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  archived?: boolean;
  concerns?: string[];
  skinTypes?: string[];
  hairConcerns?: string[];
  image: string;
  images?: string[];
  accent?: string;
  rating?: number;
  reviews?: number;
};

export function mapProduct(row: Record<string, unknown>): Product {
  const concernsRaw = row.concerns;
  const skinRaw = row.skin_types ?? row.skinTypes;
  const hairRaw = row.hair_concerns ?? row.hairConcerns;
  const imagesRaw = row.images;
  const image = String(row.image ?? '');
  const tag = row.tag ? String(row.tag) : undefined;
  const bestSeller = Boolean(row.best_seller ?? row.bestSeller ?? tag === 'Best');
  const newArrival = Boolean(row.new_arrival ?? row.newArrival ?? tag === 'New');
  const featured = Boolean(row.featured ?? (bestSeller || newArrival));
  const stockQty =
    row.stock_qty != null
      ? Number(row.stock_qty)
      : row.in_stock === false
        ? 0
        : 48;

  return {
    id: String(row.id),
    name: String(row.name),
    price: Number(row.price),
    compareAtPrice:
      row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    category: String(row.category ?? 'Skincare'),
    brand: row.brand ? String(row.brand) : 'SO GOOD',
    shortDescription: String(row.short_description ?? row.description ?? ''),
    rating: Number(row.rating ?? 0),
    reviews: Number(row.reviews ?? 0),
    description: String(row.description ?? ''),
    ingredients: String(row.ingredients ?? ''),
    benefits: String(row.benefits ?? ''),
    directions: String(row.directions ?? ''),
    warnings: row.warnings ? String(row.warnings) : '',
    inStock: stockQty > 0 && Boolean(row.in_stock ?? true),
    stockQty,
    sku: row.sku ? String(row.sku) : String(row.id).toUpperCase(),
    tag,
    featured,
    bestSeller,
    newArrival,
    archived: Boolean(row.archived),
    concerns: Array.isArray(concernsRaw) ? concernsRaw.map(String) : [],
    skinTypes: Array.isArray(skinRaw) ? skinRaw.map(String) : ['all'],
    hairConcerns: Array.isArray(hairRaw) ? hairRaw.map(String) : [],
    image,
    images: Array.isArray(imagesRaw) && imagesRaw.length ? imagesRaw.map(String) : image ? [image] : [],
    accent: String(row.accent ?? '#111111'),
  };
}

export function validateProductInput(input: ProductInput): string | null {
  if (!input.name.trim()) return 'Enter a product name.';
  if (!input.category.trim()) return 'Choose a category.';
  if (!Number.isFinite(input.price) || input.price < 0) return 'Enter a valid price.';
  if (input.compareAtPrice != null && input.compareAtPrice < input.price) {
    return 'Compare-at price should be greater than or equal to price.';
  }
  if (!input.description.trim() && !input.shortDescription?.trim()) {
    return 'Enter a description.';
  }
  if (!input.image.trim()) return 'Add a product image URL or upload a photo.';
  if (input.stockQty != null && input.stockQty < 0) return 'Stock cannot be negative.';
  return null;
}

function toRow(input: ProductInput, id: string): Record<string, unknown> {
  const stock = input.stockQty ?? (input.inStock === false ? 0 : 48);
  const images = input.images?.length ? input.images : [input.image];
  return {
    id,
    name: input.name.trim(),
    price: input.price,
    compare_at_price: input.compareAtPrice ?? null,
    category: input.category.trim(),
    brand: (input.brand || 'SO GOOD').trim(),
    short_description: (input.shortDescription || input.description).trim(),
    description: (input.description || input.shortDescription || '').trim(),
    ingredients: input.ingredients?.trim() || '',
    benefits: input.benefits?.trim() || '',
    directions: input.directions?.trim() || '',
    warnings: input.warnings?.trim() || '',
    in_stock: stock > 0 && input.inStock !== false,
    stock_qty: stock,
    sku: (input.sku || id).trim().toUpperCase(),
    tag: input.tag || null,
    featured: Boolean(input.featured),
    best_seller: Boolean(input.bestSeller),
    new_arrival: Boolean(input.newArrival),
    archived: Boolean(input.archived),
    concerns: input.concerns || [],
    skin_types: input.skinTypes?.length ? input.skinTypes : ['all'],
    hair_concerns: input.hairConcerns || [],
    image: input.image.trim(),
    images,
    accent: input.accent || '#F5F3EF',
    rating: input.rating ?? 0,
    reviews: input.reviews ?? 0,
  };
}

export async function fetchProductsCloud(opts?: {
  includeArchived?: boolean;
}): Promise<Product[]> {
  const sb = getSupabase();
  if (!sb) {
    const list = getDemoCatalog();
    return opts?.includeArchived ? list : list.filter((p) => !p.archived);
  }

  let query = sb.from('products').select('*').order('created_at', { ascending: false });
  if (!opts?.includeArchived) {
    query = query.eq('archived', false);
  }
  const { data, error } = await query;
  if (error || !data?.length) {
    const list = getDemoCatalog();
    return opts?.includeArchived ? list : list.filter((p) => !p.archived);
  }
  return data.map((r) => mapProduct(r as Record<string, unknown>));
}

export async function fetchAdminProductsCloud(): Promise<Product[]> {
  const sb = getSupabase();
  if (!sb) return getDemoCatalog().map((p) => ({ ...p }));
  const { data, error } = await sb
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return getDemoCatalog().map((p) => ({ ...p }));
  return data.map((r) => mapProduct(r as Record<string, unknown>));
}

export async function fetchCategoriesCloud(): Promise<ShopCategory[]> {
  const sb = getSupabase();
  if (!sb) return SHOP_CATEGORIES;
  const { data, error } = await sb
    .from('categories')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });
  if (error || !data?.length) return SHOP_CATEGORIES;
  return data.map((row) => {
    const id = String(row.id);
    const filter =
      id === 'NewArrivals'
        ? 'new'
        : id === 'BestSellers'
          ? 'bestsellers'
          : ('category' as const);
    return {
      id,
      name: String(row.name),
      image: String(row.image || ''),
      sortOrder: Number(row.sort_order ?? 0),
      filter:
        id === 'NewArrivals' ? 'new' : id === 'BestSellers' ? 'bestsellers' : 'category',
    };
  });
}

export async function upsertProductCloud(
  input: ProductInput
): Promise<ProductResult> {
  const validation = validateProductInput(input);
  if (validation) return { ok: false, message: validation };

  const id =
    (input.id?.trim() ||
      `sg-${input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24)}-${Date.now().toString(36)}`).slice(0, 64);

  const row = toRow(input, id);
  const sb = getSupabase();
  const mapped = mapProduct(row);

  if (!sb || !isCloudMode()) {
    const list = getDemoCatalog();
    const idx = list.findIndex((p) => p.id === id);
    if (idx >= 0) list[idx] = mapped;
    else list.unshift(mapped);
    setDemoCatalog([...list]);
    return { ok: true, data: mapped };
  }

  const { data, error } = await sb.from('products').upsert(row).select('*').single();
  if (error || !data) {
    return { ok: false, message: error?.message || 'Could not save product.' };
  }
  return { ok: true, data: mapProduct(data as Record<string, unknown>) };
}

export async function setProductArchivedCloud(
  id: string,
  archived: boolean
): Promise<ProductResult> {
  const sb = getSupabase();
  if (!sb || !isCloudMode()) {
    const list = getDemoCatalog();
    const idx = list.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, message: 'Product not found.' };
    list[idx] = { ...list[idx], archived };
    setDemoCatalog([...list]);
    return { ok: true, data: list[idx] };
  }
  const { data, error } = await sb
    .from('products')
    .update({ archived })
    .eq('id', id)
    .select('*')
    .maybeSingle();
  if (error || !data) return { ok: false, message: error?.message || 'Update failed.' };
  return { ok: true, data: mapProduct(data as Record<string, unknown>) };
}

export async function updateProductStockCloud(
  id: string,
  stockQty: number
): Promise<ProductResult> {
  if (stockQty < 0) return { ok: false, message: 'Stock cannot be negative.' };
  const sb = getSupabase();
  if (!sb || !isCloudMode()) {
    const list = getDemoCatalog();
    const idx = list.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, message: 'Product not found.' };
    list[idx] = { ...list[idx], stockQty, inStock: stockQty > 0 };
    setDemoCatalog([...list]);
    return { ok: true, data: list[idx] };
  }
  const { data, error } = await sb
    .from('products')
    .update({ stock_qty: stockQty, in_stock: stockQty > 0 })
    .eq('id', id)
    .select('*')
    .maybeSingle();
  if (error || !data) return { ok: false, message: error?.message || 'Stock update failed.' };
  return { ok: true, data: mapProduct(data as Record<string, unknown>) };
}

/** Admin image → Storage `product-images` (cloud) or local URI (demo). */
export async function pickAndUploadProductImage(
  productId: string
): Promise<ProductResult<string>> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { ok: false, message: 'Photo library permission is required.' };
  }
  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  if (picked.canceled || !picked.assets?.[0]?.uri) {
    return { ok: false, message: 'No photo selected.' };
  }
  const uri = picked.assets[0].uri;
  const sb = getSupabase();
  if (!sb || !isCloudMode()) return { ok: true, data: uri };

  try {
    const res = await fetch(uri);
    const blob = await res.blob();
    const ext = (picked.assets[0].mimeType?.split('/')[1] || 'jpeg').replace('jpeg', 'jpg');
    const path = `${productId}/${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('product-images').upload(path, blob, {
      upsert: true,
      contentType: picked.assets[0].mimeType || 'image/jpeg',
    });
    if (error) return { ok: false, message: error.message };
    const { data } = sb.storage.from('product-images').getPublicUrl(path);
    return { ok: true, data: `${data.publicUrl}?t=${Date.now()}` };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Upload failed.',
    };
  }
}

export function productToInput(p: Product): ProductInput {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    category: p.category,
    brand: p.brand,
    shortDescription: p.shortDescription,
    description: p.description,
    ingredients: p.ingredients,
    benefits: p.benefits,
    directions: p.directions,
    warnings: p.warnings,
    inStock: p.inStock,
    stockQty: p.stockQty,
    sku: p.sku,
    tag: p.tag ?? null,
    featured: p.featured,
    bestSeller: p.bestSeller,
    newArrival: p.newArrival,
    archived: p.archived,
    concerns: p.concerns,
    skinTypes: p.skinTypes,
    hairConcerns: p.hairConcerns,
    image: p.image,
    images: p.images,
    accent: p.accent,
    rating: p.rating,
    reviews: p.reviews,
  };
}
