-- SO GOOD Beauty — Phase 2 schema (run AFTER schema.sql)
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS patterns where needed.
-- Milestone 0 environment migration.

-- ── Profiles: rewards balance ──────────────────────────────────
alter table public.profiles
  add column if not exists points int not null default 0;

alter table public.profiles
  add column if not exists avatar_url text;

-- ── Products: shop fields from Phase 1 catalog ─────────────────
alter table public.products
  add column if not exists compare_at_price numeric(10,2);

alter table public.products
  add column if not exists concerns text[] not null default '{}';

alter table public.products
  add column if not exists skin_types text[] not null default '{all}';

alter table public.products
  add column if not exists archived boolean not null default false;

-- Public read should hide archived (replace policy)
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  using (coalesce(archived, false) = false);

-- Admins still see all via same admin write policy (ALL includes select)
-- Add explicit admin select for archived:
drop policy if exists "products_admin_select_all" on public.products;
create policy "products_admin_select_all"
  on public.products for select
  using (public.is_admin());

-- ── Categories (for web admin + mobile filters) ────────────────
create table if not exists public.categories (
  id text primary key,
  name text not null,
  image text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select
  using (active = true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── Addresses ──────────────────────────────────────────────────
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  line text not null,
  phone text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

alter table public.addresses enable row level security;

drop policy if exists "addresses_select_own" on public.addresses;
create policy "addresses_select_own"
  on public.addresses for select
  using (auth.uid() = user_id);

drop policy if exists "addresses_insert_own" on public.addresses;
create policy "addresses_insert_own"
  on public.addresses for insert
  with check (auth.uid() = user_id);

drop policy if exists "addresses_update_own" on public.addresses;
create policy "addresses_update_own"
  on public.addresses for update
  using (auth.uid() = user_id);

drop policy if exists "addresses_delete_own" on public.addresses;
create policy "addresses_delete_own"
  on public.addresses for delete
  using (auth.uid() = user_id);

drop policy if exists "addresses_admin_select" on public.addresses;
create policy "addresses_admin_select"
  on public.addresses for select
  using (public.is_admin());

-- ── Wishlist ───────────────────────────────────────────────────
create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table public.wishlist_items enable row level security;

drop policy if exists "wishlist_select_own" on public.wishlist_items;
create policy "wishlist_select_own"
  on public.wishlist_items for select
  using (auth.uid() = user_id);

drop policy if exists "wishlist_insert_own" on public.wishlist_items;
create policy "wishlist_insert_own"
  on public.wishlist_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "wishlist_delete_own" on public.wishlist_items;
create policy "wishlist_delete_own"
  on public.wishlist_items for delete
  using (auth.uid() = user_id);

-- ── Cart ───────────────────────────────────────────────────────
create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  qty int not null default 1 check (qty > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table public.cart_items enable row level security;

drop policy if exists "cart_select_own" on public.cart_items;
create policy "cart_select_own"
  on public.cart_items for select
  using (auth.uid() = user_id);

drop policy if exists "cart_insert_own" on public.cart_items;
create policy "cart_insert_own"
  on public.cart_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "cart_update_own" on public.cart_items;
create policy "cart_update_own"
  on public.cart_items for update
  using (auth.uid() = user_id);

drop policy if exists "cart_delete_own" on public.cart_items;
create policy "cart_delete_own"
  on public.cart_items for delete
  using (auth.uid() = user_id);

-- ── Payment methods (metadata only — never store raw PAN) ──────
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('card', 'mobile_money', 'cod')),
  label text not null default '',
  last4 text,
  brand text,
  provider_customer_id text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.payment_methods enable row level security;

drop policy if exists "payment_methods_own" on public.payment_methods;
create policy "payment_methods_own"
  on public.payment_methods for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Rewards ledger ─────────────────────────────────────────────
create table if not exists public.rewards_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  points int not null,
  reason text not null,
  order_id text references public.orders (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists rewards_ledger_user_id_idx on public.rewards_ledger (user_id);

alter table public.rewards_ledger enable row level security;

drop policy if exists "rewards_select_own" on public.rewards_ledger;
create policy "rewards_select_own"
  on public.rewards_ledger for select
  using (auth.uid() = user_id or public.is_admin());

-- Inserts via service role / edge functions (customers don't mint points)
drop policy if exists "rewards_admin_insert" on public.rewards_ledger;
create policy "rewards_admin_insert"
  on public.rewards_ledger for insert
  with check (public.is_admin());

-- ── Coupons / promotions (admin) ───────────────────────────────
create table if not exists public.coupons (
  code text primary key,
  kind text not null check (kind in ('percent', 'fixed', 'free_ship')),
  value numeric(10,2) not null default 0,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  max_redemptions int,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

drop policy if exists "coupons_public_read_active" on public.coupons;
create policy "coupons_public_read_active"
  on public.coupons for select
  using (active = true);

drop policy if exists "coupons_admin_write" on public.coupons;
create policy "coupons_admin_write"
  on public.coupons for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.coupons (code, kind, value, active)
values
  ('SOGOOD10', 'percent', 10, true),
  ('FREESHIP', 'free_ship', 0, true)
on conflict (code) do nothing;

-- ── Support tickets (web admin later) ──────────────────────────
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text,
  subject text not null,
  body text not null,
  status text not null default 'open'
    check (status in ('open', 'pending', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;

drop policy if exists "support_insert_own" on public.support_tickets;
create policy "support_insert_own"
  on public.support_tickets for insert
  with check (auth.uid() = user_id or user_id is null);

drop policy if exists "support_select_own" on public.support_tickets;
create policy "support_select_own"
  on public.support_tickets for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "support_admin_update" on public.support_tickets;
create policy "support_admin_update"
  on public.support_tickets for update
  using (public.is_admin());

-- ── Activity logs (admin audit) ────────────────────────────────
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.activity_logs enable row level security;

drop policy if exists "activity_admin_read" on public.activity_logs;
create policy "activity_admin_read"
  on public.activity_logs for select
  using (public.is_admin());

drop policy if exists "activity_admin_insert" on public.activity_logs;
create policy "activity_admin_insert"
  on public.activity_logs for insert
  with check (public.is_admin());

-- ── Reviews (product reviews, moderated later) ─────────────────
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  rating int not null check (rating between 1 and 5),
  title text,
  body text not null default '',
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_public_read_approved" on public.reviews;
create policy "reviews_public_read_approved"
  on public.reviews for select
  using (approved = true or auth.uid() = user_id or public.is_admin());

drop policy if exists "reviews_insert_auth" on public.reviews;
create policy "reviews_insert_auth"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "reviews_admin_update" on public.reviews;
create policy "reviews_admin_update"
  on public.reviews for update
  using (public.is_admin());

-- Done. Next: paste keys in .env → restart Expo → Milestone 1 Auth.
