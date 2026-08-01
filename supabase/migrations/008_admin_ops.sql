-- SO GOOD Beauty — Milestone 7 remaining modules support
-- Run AFTER 007_admin_dashboard.sql
--
-- Ready already (002): coupons, reviews, support_tickets, activity_logs, rewards_ledger
-- This migration adds:
--   • notification_campaigns (admin compose/history — M8-compatible, no duplicate push system)
--   • push_tokens admin select
--   • admin_adjust_rewards (ledger + profiles.points)
--   • richer admin_dashboard_stats for overview analytics

-- ── Push tokens: admins can count/list for campaign targeting ───
drop policy if exists "push_admin_select" on public.push_tokens;
create policy "push_admin_select"
  on public.push_tokens for select
  using (public.is_admin());

-- ── Notification campaigns (admin UI + M8 history) ──────────────
create table if not exists public.notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references auth.users (id) on delete set null,
  title text not null,
  body text not null,
  audience text not null default 'all'
    check (audience in ('all', 'user')),
  target_user_id uuid references auth.users (id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'queued', 'sent', 'failed')),
  sent_count int not null default 0,
  error_message text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists notification_campaigns_created_at_idx
  on public.notification_campaigns (created_at desc);

alter table public.notification_campaigns enable row level security;

drop policy if exists "notification_campaigns_admin_all" on public.notification_campaigns;
create policy "notification_campaigns_admin_all"
  on public.notification_campaigns for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── Rewards: admin adjust points safely ─────────────────────────
create or replace function public.admin_adjust_rewards(
  p_user_id uuid,
  p_points int,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new int;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;
  if p_points = 0 then
    raise exception 'POINTS_REQUIRED';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'REASON_REQUIRED';
  end if;

  insert into public.rewards_ledger (user_id, points, reason)
  values (p_user_id, p_points, trim(p_reason));

  update public.profiles
  set points = greatest(0, coalesce(points, 0) + p_points)
  where id = p_user_id
  returning points into v_new;

  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, meta)
  values (
    auth.uid(),
    'rewards_adjust',
    'profile',
    p_user_id::text,
    jsonb_build_object('points', p_points, 'reason', trim(p_reason), 'balance', v_new)
  );

  return jsonb_build_object('ok', true, 'points', v_new);
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_adjust_rewards(uuid, int, text) from public;
grant execute on function public.admin_adjust_rewards(uuid, int, text) to authenticated;

-- ── Richer overview stats ───────────────────────────────────────
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (timezone('utc', now()))::date;
  v_orders_today int;
  v_revenue_paid numeric(12,2);
  v_revenue_7d numeric(12,2);
  v_orders_7d int;
  v_pending_orders int;
  v_low_stock int;
  v_customers int;
  v_payments_paid int;
  v_open_support int;
  v_pending_reviews int;
  v_active_coupons int;
  v_push_tokens int;
  v_by_status jsonb;
  v_revenue_by_day jsonb;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  select count(*) into v_orders_today
  from public.orders where created_at::date = v_today;

  select coalesce(sum(total), 0) into v_revenue_paid
  from public.orders where payment_status = 'paid';

  select coalesce(sum(total), 0), count(*) into v_revenue_7d, v_orders_7d
  from public.orders
  where created_at >= (timezone('utc', now()) - interval '7 days')
    and payment_status = 'paid';

  select count(*) into v_pending_orders
  from public.orders
  where status in ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery');

  select count(*) into v_low_stock
  from public.products
  where coalesce(archived, false) = false and coalesce(stock_qty, 0) <= 5;

  select count(*) into v_customers
  from public.profiles where coalesce(role, 'customer') = 'customer';

  select count(*) into v_payments_paid
  from public.payments where status = 'paid';

  select count(*) into v_open_support
  from public.support_tickets where status in ('open', 'pending');

  select count(*) into v_pending_reviews
  from public.reviews where approved = false;

  select count(*) into v_active_coupons
  from public.coupons where active = true;

  select count(*) into v_push_tokens
  from public.push_tokens;

  select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb) into v_by_status
  from (
    select status, count(*)::int as cnt
    from public.orders
    group by status
  ) s;

  select coalesce(jsonb_agg(row_to_json(d)::jsonb order by d.day), '[]'::jsonb)
  into v_revenue_by_day
  from (
    select created_at::date as day, coalesce(sum(total), 0)::numeric(12,2) as revenue, count(*)::int as orders
    from public.orders
    where created_at >= (timezone('utc', now()) - interval '7 days')
      and payment_status = 'paid'
    group by created_at::date
  ) d;

  return jsonb_build_object(
    'orders_today', v_orders_today,
    'revenue_paid', v_revenue_paid,
    'revenue_7d', v_revenue_7d,
    'orders_7d', v_orders_7d,
    'pending_orders', v_pending_orders,
    'low_stock', v_low_stock,
    'customers', v_customers,
    'payments_paid', v_payments_paid,
    'open_support', v_open_support,
    'pending_reviews', v_pending_reviews,
    'active_coupons', v_active_coupons,
    'push_tokens', v_push_tokens,
    'orders_by_status', v_by_status,
    'revenue_by_day', v_revenue_by_day
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_dashboard_stats() from public;
grant execute on function public.admin_dashboard_stats() to authenticated;
