-- SO GOOD Beauty — Milestone 8: Notifications inbox + prefs + earn-on-delivered
-- Run AFTER 008_admin_ops.sql
--
-- Reward rule (server-enforced):
--   On first transition to Delivered: award floor(order.total) points (0 if total < 1).
--   Idempotent via unique index on rewards_ledger(order_id) WHERE reason = 'order_delivered'.
--
-- Redemption: deferred to hardening/audit — see docs/MILESTONE8_REWARDS.md

-- ── Notification preferences ────────────────────────────────────
create table if not exists public.notification_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  push_enabled boolean not null default true,
  order_updates boolean not null default true,
  payments boolean not null default true,
  promotions boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_prefs enable row level security;

drop policy if exists "notification_prefs_select_own" on public.notification_prefs;
create policy "notification_prefs_select_own"
  on public.notification_prefs for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "notification_prefs_upsert_own" on public.notification_prefs;
create policy "notification_prefs_insert_own"
  on public.notification_prefs for insert
  with check (auth.uid() = user_id);

drop policy if exists "notification_prefs_update_own" on public.notification_prefs;
create policy "notification_prefs_update_own"
  on public.notification_prefs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Per-user notification inbox ─────────────────────────────────
create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text not null,
  type text not null default 'general'
    check (type in (
      'general',
      'order_status',
      'payment',
      'refund',
      'promotion',
      'rewards'
    )),
  data jsonb not null default '{}'::jsonb,
  order_id text references public.orders (id) on delete set null,
  campaign_id uuid references public.notification_campaigns (id) on delete set null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists user_notifications_user_created_idx
  on public.user_notifications (user_id, created_at desc);

create index if not exists user_notifications_unread_idx
  on public.user_notifications (user_id)
  where read_at is null;

alter table public.user_notifications enable row level security;

drop policy if exists "user_notifications_select_own" on public.user_notifications;
create policy "user_notifications_select_own"
  on public.user_notifications for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "user_notifications_update_own" on public.user_notifications;
-- No direct customer UPDATE — use mark_notification_read / mark_all_notifications_read RPCs.

-- No customer INSERT — server/admin/security definer only
drop policy if exists "user_notifications_admin_insert" on public.user_notifications;
create policy "user_notifications_admin_insert"
  on public.user_notifications for insert
  with check (public.is_admin());

-- ── Idempotent order-delivered rewards ──────────────────────────
create unique index if not exists rewards_ledger_order_delivered_uidx
  on public.rewards_ledger (order_id)
  where order_id is not null and reason = 'order_delivered';

create or replace function public.award_order_delivered_rewards(p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_points int;
  v_new int;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'message', 'ORDER_NOT_FOUND');
  end if;
  if v_order.user_id is null then
    return jsonb_build_object('ok', false, 'message', 'NO_USER');
  end if;
  if v_order.status <> 'Delivered' then
    return jsonb_build_object('ok', false, 'message', 'NOT_DELIVERED');
  end if;

  v_points := greatest(0, floor(coalesce(v_order.total, 0))::int);
  if v_points <= 0 then
    return jsonb_build_object('ok', true, 'points', 0, 'skipped', true);
  end if;

  begin
    insert into public.rewards_ledger (user_id, points, reason, order_id)
    values (
      v_order.user_id,
      v_points,
      'order_delivered',
      v_order.id
    );
  exception
    when unique_violation then
      return jsonb_build_object('ok', true, 'idempotent', true, 'points', 0);
  end;

  update public.profiles
  set points = coalesce(points, 0) + v_points
  where id = v_order.user_id
  returning points into v_new;

  insert into public.user_notifications (user_id, title, body, type, data, order_id)
  values (
    v_order.user_id,
    'You earned rewards',
    format('+%s points for delivered order %s', v_points, v_order.id),
    'rewards',
    jsonb_build_object('screen', 'rewards', 'orderId', v_order.id, 'points', v_points),
    v_order.id
  );

  return jsonb_build_object('ok', true, 'points', v_points, 'balance', v_new);
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.award_order_delivered_rewards(text) from public;
-- Only callable from other security-definer paths (admin_update_order) / service role.

create or replace function public.mark_notification_read(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.user_notifications
  set read_at = coalesce(read_at, now())
  where id = p_id and user_id = auth.uid();
  if not found then
    return jsonb_build_object('ok', false, 'message', 'NOT_FOUND');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.mark_notification_read(uuid) from public;
grant execute on function public.mark_notification_read(uuid) to authenticated;

create or replace function public.mark_all_notifications_read()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.user_notifications
  set read_at = now()
  where user_id = auth.uid() and read_at is null;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.mark_all_notifications_read() from public;
grant execute on function public.mark_all_notifications_read() to authenticated;

create or replace function public.upsert_notification_prefs(
  p_push_enabled boolean default true,
  p_order_updates boolean default true,
  p_payments boolean default true,
  p_promotions boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  insert into public.notification_prefs (
    user_id, push_enabled, order_updates, payments, promotions, updated_at
  ) values (
    auth.uid(), p_push_enabled, p_order_updates, p_payments, p_promotions, now()
  )
  on conflict (user_id) do update set
    push_enabled = excluded.push_enabled,
    order_updates = excluded.order_updates,
    payments = excluded.payments,
    promotions = excluded.promotions,
    updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.upsert_notification_prefs(boolean, boolean, boolean, boolean) from public;
grant execute on function public.upsert_notification_prefs(boolean, boolean, boolean, boolean) to authenticated;

-- Helper: insert inbox row (security definer for order/payment paths)
create or replace function public.enqueue_user_notification(
  p_user_id uuid,
  p_title text,
  p_body text,
  p_type text default 'general',
  p_data jsonb default '{}'::jsonb,
  p_order_id text default null,
  p_campaign_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_prefs public.notification_prefs%rowtype;
  v_allow boolean := true;
begin
  if p_user_id is null then
    return null;
  end if;
  -- Callable from other security definer functions only (not granted to authenticated).

  select * into v_prefs from public.notification_prefs where user_id = p_user_id;
  if found then
    if p_type = 'order_status' and not v_prefs.order_updates then v_allow := false; end if;
    if p_type in ('payment', 'refund') and not v_prefs.payments then v_allow := false; end if;
    if p_type = 'promotion' and not v_prefs.promotions then v_allow := false; end if;
  end if;

  if not v_allow then
    return null;
  end if;

  insert into public.user_notifications (
    user_id, title, body, type, data, order_id, campaign_id
  ) values (
    p_user_id, p_title, p_body, p_type, coalesce(p_data, '{}'::jsonb), p_order_id, p_campaign_id
  ) returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.enqueue_user_notification(uuid, text, text, text, jsonb, text, uuid) from public;
-- Service role / other security definer functions only (not granted to authenticated).

-- ── Patch admin_update_order: inbox + rewards on Delivered ───────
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
  v_notify jsonb := null;
  v_award jsonb := null;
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

    if v_order.user_id is not null and p_status is distinct from v_prev then
      perform public.enqueue_user_notification(
        v_order.user_id,
        'Order update',
        format('Order %s is now %s', p_order_id, p_status),
        case when p_status = 'Refunded' then 'refund' else 'order_status' end,
        jsonb_build_object(
          'screen', 'track',
          'orderId', p_order_id,
          'status', p_status
        ),
        p_order_id,
        null
      );
      v_notify := jsonb_build_object(
        'userId', v_order.user_id,
        'title', 'Order update',
        'body', format('Order %s is now %s', p_order_id, p_status),
        'data', jsonb_build_object('screen', 'track', 'orderId', p_order_id, 'status', p_status)
      );
    end if;

    if p_status = 'Delivered' and v_prev is distinct from 'Delivered' then
      v_award := public.award_order_delivered_rewards(p_order_id);
    end if;
  end if;

  if p_tracking_number is not null or p_tracking_url is not null or p_carrier is not null then
    update public.orders set
      tracking_number = coalesce(p_tracking_number, tracking_number),
      tracking_url = coalesce(p_tracking_url, tracking_url),
      carrier = coalesce(p_carrier, carrier),
      updated_at = now()
    where id = p_order_id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'order_id', p_order_id,
    'notify', v_notify,
    'rewards', v_award
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_update_order(text, text, text, text, text, text) from public;
grant execute on function public.admin_update_order(text, text, text, text, text, text) to authenticated;

-- Notify payload helper after refunds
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
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.orders
  set payment_status = 'refunded', updated_at = now()
  where id = p_order_id
  returning * into v_order;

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

  if v_order.user_id is not null then
    perform public.enqueue_user_notification(
      v_order.user_id,
      'Payment refunded',
      format('A refund was issued for order %s', p_order_id),
      'refund',
      jsonb_build_object('screen', 'track', 'orderId', p_order_id),
      p_order_id,
      null
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'payment_id', case when v_payment.id is null then null else v_payment.id end,
    'provider_ref', v_payment.provider_ref,
    'notify', case when v_order.user_id is null then null else jsonb_build_object(
      'userId', v_order.user_id,
      'title', 'Payment refunded',
      'body', format('A refund was issued for order %s', p_order_id),
      'data', jsonb_build_object('screen', 'track', 'orderId', p_order_id)
    ) end
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_mark_payment_refunded(text, text) from public;
grant execute on function public.admin_mark_payment_refunded(text, text) to authenticated;
