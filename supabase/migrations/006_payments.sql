-- SO GOOD Beauty — Milestone 6: Payments table, status vocabulary, refund helpers
-- Run AFTER 005_orders.sql
--
-- Recovery strategy (documented):
--   Recoverable payment record + server-side verify → place order → auto-refund if order fails.
--   Payments are written only by Edge Functions (service role). Clients may SELECT own rows.
--   Clients never set payment status to paid/refunded.

-- ── Expand orders.payment_status ────────────────────────────────
alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders
  add constraint orders_payment_status_check
  check (payment_status in (
    'pending',
    'processing',
    'paid',
    'failed',
    'cancelled',
    'refunded',
    'cod' -- legacy; treat as pending/pay-on-delivery
  ));

update public.orders set payment_status = 'pending' where payment_status = 'cod';

-- place_order: never trust client "paid" — always start pending; finalize-checkout upgrades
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
  v_pay_status text := 'pending';
  v_kind text := lower(coalesce(payload->>'payment_kind', ''));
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

  -- COD stays pending (pay on delivery). Card/other also pending until Edge verifies.
  if v_kind = 'cod' or coalesce(payload->>'payment_method', '') ilike '%cod%'
     or coalesce(payload->>'payment_method', '') ilike '%cash%' then
    v_pay_status := 'pending';
  else
    v_pay_status := 'pending';
  end if;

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
    v_pay_status,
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

-- ── Payments table ──────────────────────────────────────────────
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id text references public.orders (id) on delete set null,
  provider text not null check (provider in ('stripe', 'cod', 'waafi', 'demo')),
  method text not null check (method in ('card', 'cod', 'mobile_money')),
  status text not null default 'pending'
    check (status in (
      'pending',
      'processing',
      'paid',
      'failed',
      'cancelled',
      'refunded'
    )),
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'usd',
  provider_ref text,
  idempotency_key text,
  last4 text,
  brand text,
  receipt_email text,
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists payments_idempotency_key_uidx
  on public.payments (idempotency_key)
  where idempotency_key is not null;

create index if not exists payments_user_id_idx on public.payments (user_id);
create index if not exists payments_order_id_idx on public.payments (order_id);
create index if not exists payments_provider_ref_idx on public.payments (provider_ref);

alter table public.payments enable row level security;

drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

-- No insert/update/delete policies for authenticated → clients cannot mutate.
-- Edge Functions use service role.

-- Mark order payment after trusted Edge verification (admin or service via RPC)
create or replace function public.set_order_payment_status(
  p_order_id text,
  p_status text,
  p_ref text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Callable only by admin OR service role (auth.uid() null with service bypasses is tricky).
  -- Edge Functions use service role which bypasses this check via table update directly.
  -- This RPC is for admin tooling / authenticated admin only.
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;
  if p_status not in ('pending','processing','paid','failed','cancelled','refunded') then
    raise exception 'INVALID_PAYMENT_STATUS';
  end if;
  update public.orders
  set
    payment_status = p_status,
    payment_ref = coalesce(p_ref, payment_ref),
    updated_at = now()
  where id = p_order_id;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  return jsonb_build_object('ok', true);
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.set_order_payment_status(text, text, text) from public;
grant execute on function public.set_order_payment_status(text, text, text) to authenticated;

-- Admin refund intent: flip order + payment rows (Stripe money movement is Edge Function)
create or replace function public.admin_mark_payment_refunded(
  p_order_id text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public.payments%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.orders
  set payment_status = 'refunded', updated_at = now()
  where id = p_order_id;

  update public.payments
  set
    status = 'refunded',
    updated_at = now(),
    metadata = metadata || jsonb_build_object(
      'refund_note', coalesce(p_note, ''),
      'refunded_at', now()
    )
  where order_id = p_order_id
  returning * into v_payment;

  perform public.admin_update_order(p_order_id, 'Refunded', null, null, null, coalesce(p_note, 'Refunded'));

  return jsonb_build_object(
    'ok', true,
    'payment_id', case when v_payment.id is null then null else v_payment.id end,
    'provider_ref', v_payment.provider_ref
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_mark_payment_refunded(text, text) from public;
grant execute on function public.admin_mark_payment_refunded(text, text) to authenticated;
