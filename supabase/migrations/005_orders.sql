-- SO GOOD Beauty — Milestone 5: Order management, order_items, inventory-safe place_order
-- Run AFTER schema.sql + 002 + 003 + 004

-- ── Orders: extra columns ──────────────────────────────────────
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists coupon_code text;
alter table public.orders add column if not exists notes text not null default '';
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.orders add column if not exists idempotency_key text;

create unique index if not exists orders_idempotency_key_uidx
  on public.orders (idempotency_key)
  where idempotency_key is not null;

-- Migrate legacy status labels → Milestone 5 vocabulary
update public.orders set status = 'Pending' where status = 'Order Received';
update public.orders set status = 'Processing' where status = 'Preparing';
update public.orders set status_index = 0 where status = 'Pending';
update public.orders set status_index = 1 where status = 'Confirmed';
update public.orders set status_index = 2 where status = 'Processing';
update public.orders set status_index = 3 where status = 'Shipped';
update public.orders set status_index = 4 where status = 'Out for Delivery';
update public.orders set status_index = 5 where status = 'Delivered';
update public.orders set status_index = -1 where status in ('Cancelled', 'Refunded');

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in (
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
    'Refunded',
    -- legacy (kept for safety if any remain)
    'Order Received',
    'Preparing'
  ));

-- Prevent negative inventory at DB level
alter table public.products drop constraint if exists products_stock_qty_nonneg;
alter table public.products
  add constraint products_stock_qty_nonneg check (stock_qty >= 0);

-- ── Order line items (price snapshot at purchase) ──────────────
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null,
  qty int not null check (qty > 0),
  line_total numeric(10,2) not null,
  image text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);

alter table public.order_items enable row level security;

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = auth.uid()
          or public.is_admin()
        )
    )
  );

-- Inserts only via security definer place_order (no direct client insert)
drop policy if exists "order_items_insert_none" on public.order_items;
-- no insert/update/delete policies for authenticated role → blocked; RPC uses definer

-- ── Status event timeline ──────────────────────────────────────
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  status text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

create index if not exists order_events_order_id_idx on public.order_events (order_id);

alter table public.order_events enable row level security;

drop policy if exists "order_events_select_own_or_admin" on public.order_events;
create policy "order_events_select_own_or_admin"
  on public.order_events for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ── Tighten orders RLS (customers: read own + insert own only; no update) ─
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_insert_authenticated" on public.orders;
drop policy if exists "orders_insert_own" on public.orders;
-- No direct client INSERT: orders are created only via security definer place_order()

drop policy if exists "orders_update_admin" on public.orders;
create policy "orders_update_admin"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ── Atomic place_order (inventory lock + items + events) ───────
create or replace function public.place_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_order_id text := coalesce(payload->>'order_id', 'SG-' || floor(1000 + random() * 9000)::text);
  v_idem text := nullif(payload->>'idempotency_key', '');
  v_existing public.orders%rowtype;
  v_item jsonb;
  v_pid text;
  v_qty int;
  v_unit numeric(10,2);
  v_name text;
  v_image text;
  v_stock int;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := coalesce((payload->>'shipping')::numeric, 0);
  v_discount numeric(10,2) := coalesce((payload->>'discount')::numeric, 0);
  v_total numeric(10,2);
  v_email text;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if v_idem is not null then
    select * into v_existing from public.orders where idempotency_key = v_idem;
    if found then
      return jsonb_build_object('ok', true, 'order_id', v_existing.id, 'idempotent', true);
    end if;
  end if;

  select * into v_existing from public.orders where id = v_order_id;
  if found then
    if v_existing.user_id = v_uid then
      return jsonb_build_object('ok', true, 'order_id', v_existing.id, 'idempotent', true);
    end if;
    raise exception 'ORDER_ID_TAKEN';
  end if;

  if payload->'items' is null or jsonb_array_length(payload->'items') = 0 then
    raise exception 'EMPTY_CART';
  end if;

  -- Lock + validate stock; snapshot unit price from products (not client)
  for v_item in select * from jsonb_array_elements(payload->'items')
  loop
    v_pid := v_item->>'product_id';
    v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));

    select stock_qty, name, image, price into v_stock, v_name, v_image, v_unit
    from public.products
    where id = v_pid and coalesce(archived, false) = false
    for update;

    if not found then
      raise exception 'PRODUCT_MISSING:%', v_pid;
    end if;
    if v_stock < v_qty then
      raise exception 'INSUFFICIENT_STOCK:%:%:%', v_pid, v_stock, v_qty;
    end if;
    if v_unit is null or v_unit < 0 then
      raise exception 'INVALID_PRICE';
    end if;

    v_subtotal := v_subtotal + (v_unit * v_qty);
  end loop;

  v_total := round(v_subtotal - v_discount + v_shipping, 2);
  if v_total < 0 then
    v_total := 0;
  end if;

  select email into v_email from public.profiles where id = v_uid;

  insert into public.orders (
    id, user_id, user_email, customer_name, created_at, updated_at,
    items, subtotal, shipping, discount, total,
    address, phone, payment_method, payment_status, payment_ref,
    status, status_index, carrier, tracking_number, tracking_url,
    coupon_code, notes, idempotency_key
  ) values (
    v_order_id,
    v_uid,
    coalesce(v_email, payload->>'customer_email'),
    coalesce(payload->>'customer_name', ''),
    now(),
    now(),
    coalesce(payload->'items', '[]'::jsonb),
    v_subtotal,
    v_shipping,
    v_discount,
    v_total,
    coalesce(payload->>'address', ''),
    coalesce(payload->>'phone', ''),
    coalesce(payload->>'payment_method', 'card'),
    coalesce(payload->>'payment_status', 'pending'),
    nullif(payload->>'payment_ref', ''),
    'Pending',
    0,
    nullif(payload->>'carrier', ''),
    nullif(payload->>'tracking_number', ''),
    nullif(payload->>'tracking_url', ''),
    nullif(payload->>'coupon_code', ''),
    coalesce(payload->>'notes', ''),
    v_idem
  );

  for v_item in select * from jsonb_array_elements(payload->'items')
  loop
    v_pid := v_item->>'product_id';
    v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));

    select name, image, price, stock_qty into v_name, v_image, v_unit, v_stock
    from public.products where id = v_pid for update;

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, qty, line_total, image
    ) values (
      v_order_id,
      v_pid,
      coalesce(nullif(v_item->>'name', ''), v_name),
      v_unit,
      v_qty,
      round(v_unit * v_qty, 2),
      coalesce(nullif(v_item->>'image', ''), v_image, '')
    );

    update public.products
    set
      stock_qty = stock_qty - v_qty,
      in_stock = (stock_qty - v_qty) > 0,
      updated_at = now()
    where id = v_pid;
  end loop;

  insert into public.order_events (order_id, status, note, created_by)
  values (v_order_id, 'Pending', 'Order placed', v_uid);

  return jsonb_build_object(
    'ok', true,
    'order_id', v_order_id,
    'total', v_total,
    'subtotal', v_subtotal,
    'idempotent', false
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to authenticated;

-- ── Admin status / tracking update with events + cancel restock ─
create or replace function public.admin_update_order(
  p_order_id text,
  p_status text default null,
  p_tracking_number text default null,
  p_tracking_url text default null,
  p_carrier text default null,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_index int;
  v_prev text;
  r record;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  v_prev := v_order.status;

  if p_status is not null then
    if p_status not in (
      'Pending','Confirmed','Processing','Shipped','Out for Delivery','Delivered','Cancelled','Refunded'
    ) then
      raise exception 'INVALID_STATUS';
    end if;

    v_index := case p_status
      when 'Pending' then 0
      when 'Confirmed' then 1
      when 'Processing' then 2
      when 'Shipped' then 3
      when 'Out for Delivery' then 4
      when 'Delivered' then 5
      else -1
    end;

    -- Restock when moving into Cancelled/Refunded from an active fulfillment status
    if p_status in ('Cancelled', 'Refunded')
       and v_prev not in ('Cancelled', 'Refunded') then
      for r in
        select product_id, qty from public.order_items where order_id = p_order_id and product_id is not null
      loop
        update public.products
        set
          stock_qty = stock_qty + r.qty,
          in_stock = true,
          updated_at = now()
        where id = r.product_id;
      end loop;
    end if;

    update public.orders
    set status = p_status, status_index = v_index, updated_at = now()
    where id = p_order_id;

    insert into public.order_events (order_id, status, note, created_by)
    values (p_order_id, p_status, coalesce(p_note, ''), auth.uid());
  end if;

  if p_tracking_number is not null or p_tracking_url is not null or p_carrier is not null then
    update public.orders set
      tracking_number = coalesce(p_tracking_number, tracking_number),
      tracking_url = coalesce(p_tracking_url, tracking_url),
      carrier = coalesce(p_carrier, carrier),
      updated_at = now()
    where id = p_order_id;
  end if;

  return jsonb_build_object('ok', true, 'order_id', p_order_id);
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_update_order(text, text, text, text, text, text) from public;
grant execute on function public.admin_update_order(text, text, text, text, text, text) to authenticated;
