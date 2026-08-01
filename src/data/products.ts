export type Product = {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  brand?: string;
  shortDescription?: string;
  rating: number;
  reviews: number;
  description: string;
  ingredients: string;
  benefits: string;
  directions: string;
  warnings?: string;
  inStock: boolean;
  stockQty?: number;
  sku?: string;
  tag?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  archived?: boolean;
  concerns: string[];
  skinTypes: string[];
  hairConcerns?: string[];
  image: string;
  images?: string[];
  accent: string;
};

export type ShopCategory = {
  id: string;
  name: string;
  image: string;
  sortOrder?: number;
  /** When set, search uses this instead of matching product.category */
  filter?: 'category' | 'new' | 'bestsellers' | 'concern';
  concern?: string;
};

export const SHOP_CATEGORIES: ShopCategory[] = [
  {
    id: 'Skincare',
    name: 'Skincare',
    image:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
  {
    id: 'Hair',
    name: 'Hair Care',
    image:
      'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
  {
    id: 'Body',
    name: 'Body Care',
    image:
      'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
  {
    id: 'Beauty',
    name: 'Beauty',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
  {
    id: 'NewArrivals',
    name: 'New Arrivals',
    image:
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=80',
    filter: 'new',
  },
  {
    id: 'BestSellers',
    name: 'Best Sellers',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    filter: 'bestsellers',
  },
  {
    id: 'Lips',
    name: 'Lips',
    image:
      'https://images.unsplash.com/photo-1586495777744-4413f21067fa?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
  {
    id: 'Sun',
    name: 'Sun',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    filter: 'category',
  },
];

export const SKIN_CONCERN_CHIPS = [
  'acne',
  'dryness',
  'oil',
  'sensitive',
  'dark-spots',
  'glow',
  'barrier',
] as const;

export const HAIR_CONCERN_CHIPS = ['hair-loss', 'dandruff', 'scalp', 'frizz', 'dryness'] as const;

export function isBestSeller(p: Product): boolean {
  return Boolean(p.bestSeller || p.tag === 'Best');
}

export function isNewArrival(p: Product): boolean {
  return Boolean(p.newArrival || p.tag === 'New');
}

export function isFeatured(p: Product): boolean {
  return Boolean(p.featured || isBestSeller(p) || isNewArrival(p));
}

function enrich(p: Product): Product {
  const hair =
    p.hairConcerns ??
    (p.category === 'Hair'
      ? p.concerns.filter((c) => ['scalp', 'frizz', 'dryness', 'hair-loss', 'dandruff'].includes(c))
      : []);
  return {
    ...p,
    brand: p.brand ?? 'SO GOOD',
    shortDescription: p.shortDescription ?? p.description,
    stockQty: p.stockQty ?? (p.inStock ? 48 : 0),
    sku: p.sku ?? p.id.toUpperCase(),
    bestSeller: p.bestSeller ?? p.tag === 'Best',
    newArrival: p.newArrival ?? p.tag === 'New',
    featured: p.featured ?? (p.tag === 'Best' || p.tag === 'New'),
    hairConcerns: hair,
    images: p.images?.length ? p.images : [p.image],
    warnings: p.warnings ?? '',
  };
}

/** Demo catalog — same stable IDs used by Cloud seed (cart/wishlist FKs). */
export const PRODUCTS: Product[] = [
  enrich({
    id: 'sg-serum-01',
    name: 'Quiet Glow Serum',
    price: 28,
    compareAtPrice: 36,
    category: 'Skincare',
    rating: 4.8,
    reviews: 42,
    description: 'A light daily serum for calm, even-looking skin.',
    ingredients: 'Niacinamide, hyaluronic acid, glycerin, quiet botanical water.',
    benefits: 'Hydrates · Softens · Supports barrier',
    directions: 'Apply 2–3 drops after cleansing, morning and night.',
    inStock: true,
    tag: 'Sale',
    concerns: ['dryness', 'glow', 'acne'],
    skinTypes: ['dry', 'normal', 'combination'],
    image:
      'https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&w=900&q=80',
    accent: '#F7F1E8',
  }),
  enrich({
    id: 'sg-cleanse-01',
    name: 'Soft Morning Cleanser',
    price: 22,
    category: 'Skincare',
    rating: 4.7,
    reviews: 61,
    description: 'Gentle gel cleanser that removes the day without stripping.',
    ingredients: 'Mild surfactants, aloe, panthenol.',
    benefits: 'Cleans · Calms · No tight feel',
    directions: 'Massage onto damp skin, rinse with lukewarm water.',
    inStock: true,
    tag: 'Best',
    concerns: ['oil', 'clarity', 'acne'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    accent: '#EAF2EC',
  }),
  enrich({
    id: 'sg-moist-01',
    name: 'Cloud Soft Moisturizer',
    price: 32,
    category: 'Skincare',
    rating: 4.9,
    reviews: 88,
    description: 'Feather-light cream that locks in moisture all day.',
    ingredients: 'Squalane, ceramides, shea butter (light).',
    benefits: 'Hydrates · Comforts · Soft finish',
    directions: 'Apply after serum as the last step of your routine.',
    inStock: true,
    tag: 'New',
    concerns: ['dryness', 'barrier', 'sensitive'],
    skinTypes: ['dry', 'normal'],
    image:
      'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
    accent: '#F5F3EF',
  }),
  enrich({
    id: 'sg-spf-01',
    name: 'Daily Soft Shield SPF 30',
    price: 26,
    category: 'Sun',
    rating: 4.6,
    reviews: 35,
    description: 'Sheer daily sunscreen with a soft finish — no white cast.',
    ingredients: 'Zinc oxide blend, vitamin E, silica.',
    benefits: 'Protects · Blurs · Wearable',
    directions: 'Apply as last morning step. Reapply as needed.',
    inStock: true,
    tag: 'New',
    concerns: ['sun', 'glow', 'dark-spots'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
    accent: '#F7F1E8',
  }),
  enrich({
    id: 'sg-shampoo-01',
    name: 'Calm Crown Shampoo',
    price: 18,
    category: 'Hair',
    rating: 4.5,
    reviews: 29,
    description: 'Quiet cleanse for scalp comfort and soft length.',
    ingredients: 'Gentle surfactants, rosemary water, panthenol.',
    benefits: 'Cleans · Softens · Scalp comfort',
    directions: 'Massage into wet hair, rinse thoroughly.',
    inStock: true,
    tag: 'Best',
    concerns: ['dryness', 'scalp', 'dandruff'],
    hairConcerns: ['scalp', 'dandruff', 'dryness'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80',
    accent: '#EAF2EC',
  }),
  enrich({
    id: 'sg-mask-01',
    name: 'Night Reset Mask',
    price: 24,
    compareAtPrice: 30,
    category: 'Skincare',
    rating: 4.7,
    reviews: 19,
    description: 'Once-a-week cream mask for a rested look by morning.',
    ingredients: 'Honey extract, oat, glycerin, quiet oils.',
    benefits: 'Restores · Softens · Comfort',
    directions: 'Apply a thin layer for 10–15 minutes, rinse or leave overnight.',
    inStock: true,
    tag: 'Sale',
    concerns: ['dryness', 'glow', 'sensitive'],
    skinTypes: ['dry', 'normal', 'combination'],
    image:
      'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?auto=format&fit=crop&w=900&q=80',
    accent: '#F7F1E8',
  }),
  enrich({
    id: 'sg-oil-01',
    name: 'Silk Length Hair Oil',
    price: 20,
    category: 'Hair',
    rating: 4.8,
    reviews: 47,
    description: 'A few drops for soft ends without weight.',
    ingredients: 'Argan oil, jojoba, vitamin E.',
    benefits: 'Shine · Soft ends · Frizz ease',
    directions: 'Warm 1–2 drops in palms, press onto mid-lengths and ends.',
    inStock: true,
    concerns: ['dryness', 'frizz'],
    hairConcerns: ['frizz', 'dryness', 'hair-loss'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=900&q=80',
    accent: '#F5F3EF',
  }),
  enrich({
    id: 'sg-toner-01',
    name: 'Balance Mist Toner',
    price: 16,
    category: 'Skincare',
    rating: 4.4,
    reviews: 22,
    description: 'A soft mist to prep skin before serum.',
    ingredients: 'Rose water, glycerin, allantoin.',
    benefits: 'Prep · Soft · Refresh',
    directions: 'Mist after cleansing or throughout the day.',
    inStock: true,
    concerns: ['oil', 'clarity', 'acne'],
    skinTypes: ['combination', 'oily', 'normal'],
    image:
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=900&q=80',
    accent: '#EAF2EC',
  }),
  enrich({
    id: 'sg-lip-01',
    name: 'Soft Day Lip Balm',
    price: 12,
    category: 'Lips',
    rating: 4.9,
    reviews: 73,
    description: 'Everyday balm with a quiet sheen.',
    ingredients: 'Beeswax, shea, vitamin E, soft oils.',
    benefits: 'Comfort · Soft · Wearable',
    directions: 'Apply anytime lips feel dry.',
    inStock: true,
    tag: 'Best',
    concerns: ['dryness'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1586495777744-4413f21067fa?auto=format&fit=crop&w=800&q=80',
    accent: '#F7F1E8',
  }),
  enrich({
    id: 'sg-eye-01',
    name: 'Dawn Eye Cream',
    price: 30,
    category: 'Beauty',
    rating: 4.6,
    reviews: 31,
    description: 'Lightweight cream for the delicate eye area.',
    ingredients: 'Caffeine, peptides, hyaluronic acid.',
    benefits: 'Depuffs · Softens · Brightens look',
    directions: 'Tap a rice-grain amount around the orbital bone morning and night.',
    inStock: true,
    tag: 'New',
    concerns: ['tired', 'glow', 'dark-spots'],
    skinTypes: ['all'],
    image:
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80',
    accent: '#F5F3EF',
  }),
];
