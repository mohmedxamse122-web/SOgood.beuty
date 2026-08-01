-- SO GOOD Beauty — Milestone 7A: Admin Dashboard support
-- Run AFTER 006_payments.sql
--
-- Enables secure admin listing of customers (profiles) and light overview stats.
-- Does NOT grant customers access to other profiles.
-- Does NOT expose service role; browser clients still use anon key + JWT + RLS.

-- ── Profiles: admin can SELECT all (customers module) ───────────
drop policy if exists "profiles_admin_select" on public.profiles;
create policy "profiles_admin_select"
  on public.profiles for select
  using (public.is_admin());

-- Admins must not rewrite arbitrary profiles via client (keep update own-only).
-- Role promotion remains a deliberate SQL / future settings action.

-- ── Overview helpers (security definer, admin-only) ─────────────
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
  v_pending_orders int;
  v_low_stock int;
  v_customers int;
  v_payments_paid int;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  select count(*) into v_orders_today
  from public.orders
  where created_at::date = v_today;

  select coalesce(sum(total), 0) into v_revenue_paid
  from public.orders
  where payment_status = 'paid';

  select count(*) into v_pending_orders
  from public.orders
  where status in ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery');

  select count(*) into v_low_stock
  from public.products
  where coalesce(archived, false) = false
    and coalesce(stock_qty, 0) <= 5;

  select count(*) into v_customers
  from public.profiles
  where coalesce(role, 'customer') = 'customer';

  select count(*) into v_payments_paid
  from public.payments
  where status = 'paid';

  return jsonb_build_object(
    'orders_today', v_orders_today,
    'revenue_paid', v_revenue_paid,
    'pending_orders', v_pending_orders,
    'low_stock', v_low_stock,
    'customers', v_customers,
    'payments_paid', v_payments_paid
  );
exception
  when others then
    return jsonb_build_object('ok', false, 'message', SQLERRM);
end;
$$;

revoke all on function public.admin_dashboard_stats() from public;
grant execute on function public.admin_dashboard_stats() to authenticated;

-- Optional activity helper for admin mutations (best-effort from web)
create or replace function public.admin_log_activity(
  p_action text,
  p_entity text default null,
  p_entity_id text default null,
  p_meta jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;
  insert into public.activity_logs (actor_id, action, entity_type, entity_id, meta)
  values (auth.uid(), p_action, p_entity, p_entity_id, coalesce(p_meta, '{}'::jsonb));
exception
  when undefined_table then
    null;
  when others then
    null; -- never block admin UX on logging
end;
$$;

revoke all on function public.admin_log_activity(text, text, text, jsonb) from public;
grant execute on function public.admin_log_activity(text, text, text, jsonb) to authenticated;
