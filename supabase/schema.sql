-- SO GOOD Beauty — run in Supabase SQL editor once
-- Enables: auth profiles, products, orders, visit tickets, push tokens

create extension if not exists "pgcrypto";

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Avoid recursive RLS: own row only. Admins use service role or elevate later.
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Products (public read)
create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric(10,2) not null,
  category text not null default 'care',
  rating numeric(3,2) not null default 0,
  reviews int not null default 0,
  description text not null default '',
  ingredients text not null default '',
  benefits text not null default '',
  directions text not null default '',
  in_stock boolean not null default true,
  tag text,
  image text not null default '',
  accent text not null default '#111111',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "products_public_read"
  on public.products for select
  using (true);

create policy "products_admin_write"
  on public.products for all
  using (exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

-- Orders
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  user_email text,
  created_at timestamptz not null default now(),
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  address text not null,
  phone text not null,
  payment_method text not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'cod')),
  payment_ref text,
  status text not null default 'Order Received',
  status_index int not null default 0,
  carrier text,
  tracking_number text,
  tracking_url text
);

alter table public.orders enable row level security;

create policy "orders_select_own_or_admin"
  on public.orders for select
  using (
    auth.uid() = user_id
    or user_email = (select email from public.profiles where id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "orders_insert_authenticated"
  on public.orders for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "orders_update_admin"
  on public.orders for update
  using (exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

-- Visit tickets (clinic desk)
create table if not exists public.visit_tickets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  free boolean not null default true,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  intake jsonb not null,
  waiting_ahead int not null default 0,
  position int not null default 1,
  status text not null default 'waiting'
    check (status in ('waiting', 'called', 'done', 'cancelled')),
  session_date date not null default (timezone('utc', now()))::date
);

alter table public.visit_tickets enable row level security;

create policy "tickets_select_own_or_admin"
  on public.visit_tickets for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "tickets_insert_anyone"
  on public.visit_tickets for insert
  with check (true);

create policy "tickets_update_admin"
  on public.visit_tickets for update
  using (exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

-- Push tokens
create table if not exists public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  token text not null unique,
  platform text,
  created_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;

create policy "push_insert_own"
  on public.push_tokens for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "push_select_own"
  on public.push_tokens for select
  using (auth.uid() = user_id);

create policy "push_update_own"
  on public.push_tokens for update
  using (auth.uid() = user_id or user_id is null);

-- Helper: count waiting today for queue position
create or replace function public.clinic_waiting_count()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
  from public.visit_tickets
  where session_date = (timezone('utc', now()))::date
    and status = 'waiting';
$$;

grant execute on function public.clinic_waiting_count() to anon, authenticated;

-- Safe admin check (avoids recursive RLS on profiles)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- Promote a staff account after they sign up (run once in SQL editor):
-- update public.profiles set role = 'admin' where email = 'you@sogood.com';

