-- SO GOOD Beauty — Milestone 3: product fields, categories seed, catalog seed, product-images storage
-- Run AFTER schema.sql, 002_phase2.sql, 003_avatars_storage.sql

alter table public.products add column if not exists short_description text;
alter table public.products add column if not exists brand text not null default 'SO GOOD';
alter table public.products add column if not exists stock_qty int not null default 0;
alter table public.products add column if not exists sku text;
alter table public.products add column if not exists featured boolean not null default false;
alter table public.products add column if not exists best_seller boolean not null default false;
alter table public.products add column if not exists new_arrival boolean not null default false;
alter table public.products add column if not exists hair_concerns text[] not null default '{}';
alter table public.products add column if not exists warnings text not null default '';
alter table public.products add column if not exists images text[] not null default '{}';
alter table public.products add column if not exists updated_at timestamptz not null default now();

update public.products set stock_qty = 48 where stock_qty = 0 and in_stock = true;
update public.products set sku = upper(id) where sku is null;
update public.products set short_description = left(description, 120) where short_description is null;
update public.products set images = array[image] where coalesce(cardinality(images),0) = 0 and image <> '';

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.categories (id, name, image, sort_order, active) values
('Skincare','Skincare','https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',10,true),
('Hair','Hair Care','https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=800&q=80',20,true),
('Body','Body Care','https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?auto=format&fit=crop&w=800&q=80',30,true),
('Beauty','Beauty','https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',40,true),
('NewArrivals','New Arrivals','https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=80',50,true),
('BestSellers','Best Sellers','https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',60,true),
('Lips','Lips','https://images.unsplash.com/photo-1586495777744-4413f21067fa?auto=format&fit=crop&w=800&q=80',70,true),
('Sun','Sun','https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',80,true)
on conflict (id) do update set
  name = excluded.name,
  image = excluded.image,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-serum-01', 'Quiet Glow Serum', 28, 36, 'Skincare', 'SO GOOD',
  'A light daily serum for calm, even-looking skin.', 'A light daily serum for calm, even-looking skin.', 'Niacinamide, hyaluronic acid, glycerin, quiet botanical water.', 'Hydrates · Softens · Supports barrier', 'Apply 2–3 drops after cleansing, morning and night.', '',
  true, 48, 'SG-SERUM-01', 'Sale',
  false, false, false, false,
  ARRAY['dryness','glow','acne']::text[], ARRAY['dry','normal','combination']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&w=900&q=80']::text[], '#F7F1E8', 4.8, 42
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-cleanse-01', 'Soft Morning Cleanser', 22, null, 'Skincare', 'SO GOOD',
  'Gentle gel cleanser that removes the day without stripping.', 'Gentle gel cleanser that removes the day without stripping.', 'Mild surfactants, aloe, panthenol.', 'Cleans · Calms · No tight feel', 'Massage onto damp skin, rinse with lukewarm water.', '',
  true, 60, 'SG-CLEANSE-01', 'Best',
  true, true, false, false,
  ARRAY['oil','clarity','acne']::text[], ARRAY['all']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80']::text[], '#EAF2EC', 4.7, 61
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-moist-01', 'Cloud Soft Moisturizer', 32, null, 'Skincare', 'SO GOOD',
  'Feather-light cream that locks in moisture all day.', 'Feather-light cream that locks in moisture all day.', 'Squalane, ceramides, shea butter (light).', 'Hydrates · Comforts · Soft finish', 'Apply after serum as the last step of your routine.', '',
  true, 40, 'SG-MOIST-01', 'New',
  true, false, true, false,
  ARRAY['dryness','barrier','sensitive']::text[], ARRAY['dry','normal']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80']::text[], '#F5F3EF', 4.9, 88
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-spf-01', 'Daily Soft Shield SPF 30', 26, null, 'Sun', 'SO GOOD',
  'Sheer daily sunscreen with a soft finish — no white cast.', 'Sheer daily sunscreen with a soft finish — no white cast.', 'Zinc oxide blend, vitamin E, silica.', 'Protects · Blurs · Wearable', 'Apply as last morning step. Reapply as needed.', '',
  true, 55, 'SG-SPF-01', 'New',
  true, false, true, false,
  ARRAY['sun','glow','dark-spots']::text[], ARRAY['all']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80']::text[], '#F7F1E8', 4.6, 35
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-shampoo-01', 'Calm Crown Shampoo', 18, null, 'Hair', 'SO GOOD',
  'Quiet cleanse for scalp comfort and soft length.', 'Quiet cleanse for scalp comfort and soft length.', 'Gentle surfactants, rosemary water, panthenol.', 'Cleans · Softens · Scalp comfort', 'Massage into wet hair, rinse thoroughly.', '',
  true, 70, 'SG-SHAMPOO-01', 'Best',
  true, true, false, false,
  ARRAY['dryness','scalp','dandruff']::text[], ARRAY['all']::text[], ARRAY['scalp','dandruff','dryness']::text[],
  'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80']::text[], '#EAF2EC', 4.5, 29
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-mask-01', 'Night Reset Mask', 24, 30, 'Skincare', 'SO GOOD',
  'Once-a-week cream mask for a rested look by morning.', 'Once-a-week cream mask for a rested look by morning.', 'Honey extract, oat, glycerin, quiet oils.', 'Restores · Softens · Comfort', 'Apply a thin layer for 10–15 minutes, rinse or leave overnight.', '',
  true, 35, 'SG-MASK-01', 'Sale',
  false, false, false, false,
  ARRAY['dryness','glow','sensitive']::text[], ARRAY['dry','normal','combination']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?auto=format&fit=crop&w=900&q=80']::text[], '#F7F1E8', 4.7, 19
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-oil-01', 'Silk Length Hair Oil', 20, null, 'Hair', 'SO GOOD',
  'A few drops for soft ends without weight.', 'A few drops for soft ends without weight.', 'Argan oil, jojoba, vitamin E.', 'Shine · Soft ends · Frizz ease', 'Warm 1–2 drops in palms, press onto mid-lengths and ends.', '',
  true, 45, 'SG-OIL-01', null,
  false, false, false, false,
  ARRAY['dryness','frizz']::text[], ARRAY['all']::text[], ARRAY['frizz','dryness','hair-loss']::text[],
  'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=900&q=80']::text[], '#F5F3EF', 4.8, 47
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-toner-01', 'Balance Mist Toner', 16, null, 'Skincare', 'SO GOOD',
  'A soft mist to prep skin before serum.', 'A soft mist to prep skin before serum.', 'Rose water, glycerin, allantoin.', 'Prep · Soft · Refresh', 'Mist after cleansing or throughout the day.', '',
  true, 50, 'SG-TONER-01', null,
  false, false, false, false,
  ARRAY['oil','clarity','acne']::text[], ARRAY['combination','oily','normal']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=900&q=80']::text[], '#EAF2EC', 4.4, 22
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-lip-01', 'Soft Day Lip Balm', 12, null, 'Lips', 'SO GOOD',
  'Everyday balm with a quiet sheen.', 'Everyday balm with a quiet sheen.', 'Beeswax, shea, vitamin E, soft oils.', 'Comfort · Soft · Wearable', 'Apply anytime lips feel dry.', '',
  true, 90, 'SG-LIP-01', 'Best',
  true, true, false, false,
  ARRAY['dryness']::text[], ARRAY['all']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1586495777744-4413f21067fa?auto=format&fit=crop&w=800&q=80', ARRAY['https://images.unsplash.com/photo-1586495777744-4413f21067fa?auto=format&fit=crop&w=800&q=80']::text[], '#F7F1E8', 4.9, 73
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into public.products (
  id, name, price, compare_at_price, category, brand, short_description, description,
  ingredients, benefits, directions, warnings, in_stock, stock_qty, sku, tag,
  featured, best_seller, new_arrival, archived, concerns, skin_types, hair_concerns,
  image, images, accent, rating, reviews
) values (
  'sg-eye-01', 'Dawn Eye Cream', 30, null, 'Beauty', 'SO GOOD',
  'Lightweight cream for the delicate eye area.', 'Lightweight cream for the delicate eye area.', 'Caffeine, peptides, hyaluronic acid.', 'Depuffs · Softens · Brightens look', 'Tap a rice-grain amount around the orbital bone morning and night.', '',
  true, 42, 'SG-EYE-01', 'New',
  true, false, true, false,
  ARRAY['tired','glow','dark-spots']::text[], ARRAY['all']::text[], '{}'::text[],
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80']::text[], '#F5F3EF', 4.6, 31
)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  category = excluded.category,
  brand = excluded.brand,
  short_description = excluded.short_description,
  description = excluded.description,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  directions = excluded.directions,
  stock_qty = excluded.stock_qty,
  sku = excluded.sku,
  tag = excluded.tag,
  featured = excluded.featured,
  best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival,
  concerns = excluded.concerns,
  skin_types = excluded.skin_types,
  hair_concerns = excluded.hair_concerns,
  image = excluded.image,
  images = excluded.images,
  accent = excluded.accent,
  rating = excluded.rating,
  reviews = excluded.reviews,
  updated_at = now();

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());
