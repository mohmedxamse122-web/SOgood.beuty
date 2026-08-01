import { PageHeader, StatCard, Badge } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { money } from '@/lib/format';
import type { DashboardStats } from '@/lib/types';
import Link from 'next/link';

export default async function OverviewPage() {
  const supabase = await createClient();
  const { data } = await supabase.rpc('admin_dashboard_stats');
  const stats = (data || {}) as DashboardStats;
  const byStatus = stats.orders_by_status || {};
  const byDay = Array.isArray(stats.revenue_by_day) ? stats.revenue_by_day : [];

  const { data: recentOrders } = await supabase
    .from('orders')
    .select('id, status, payment_status, total, created_at, customer_name')
    .order('created_at', { ascending: false })
    .limit(8);

  const { data: lowStock } = await supabase
    .from('products')
    .select('id, name, stock_qty')
    .eq('archived', false)
    .lte('stock_qty', 5)
    .order('stock_qty', { ascending: true })
    .limit(8);

  const maxDayRevenue = Math.max(1, ...byDay.map((d) => Number(d.revenue || 0)));

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Live snapshot from the same Supabase project as the mobile app."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders today" value={String(stats.orders_today ?? 0)} />
        <StatCard
          label="Paid revenue (all time)"
          value={money(Number(stats.revenue_paid ?? 0))}
        />
        <StatCard
          label="Paid revenue (7d)"
          value={money(Number(stats.revenue_7d ?? 0))}
          hint={`${stats.orders_7d ?? 0} paid orders`}
        />
        <StatCard label="Open orders" value={String(stats.pending_orders ?? 0)} />
        <StatCard label="Low stock SKUs" value={String(stats.low_stock ?? 0)} hint="stock_qty ≤ 5" />
        <StatCard label="Customers" value={String(stats.customers ?? 0)} />
        <StatCard label="Open support" value={String(stats.open_support ?? 0)} />
        <StatCard label="Pending reviews" value={String(stats.pending_reviews ?? 0)} />
        <StatCard label="Active coupons" value={String(stats.active_coupons ?? 0)} />
        <StatCard label="Push tokens" value={String(stats.push_tokens ?? 0)} />
        <StatCard label="Paid payments" value={String(stats.payments_paid ?? 0)} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-white p-5">
          <h3 className="text-sm font-semibold">Orders by status</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.keys(byStatus).length ? (
              Object.entries(byStatus).map(([status, count]) => (
                <Badge key={status} tone="neutral">
                  {status}: {count}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-[var(--muted)]">No order status data yet.</p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-white p-5">
          <h3 className="text-sm font-semibold">Paid revenue — last 7 days</h3>
          <div className="mt-4 space-y-3">
            {byDay.length ? (
              byDay.map((d) => {
                const pct = Math.round((Number(d.revenue || 0) / maxDayRevenue) * 100);
                return (
                  <div key={String(d.day)}>
                    <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                      <span>{String(d.day)}</span>
                      <span>
                        {money(Number(d.revenue || 0))} · {d.orders} orders
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--soft)]">
                      <div
                        className="h-2 rounded-full bg-[var(--gold)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-[var(--muted)]">
                No paid orders in the last 7 days (apply 008 for analytics fields).
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent orders</h3>
            <Link href="/orders" className="text-sm text-[var(--gold)]">
              View all
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {(recentOrders || []).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link
                        href={`/orders/${o.id}`}
                        className="font-medium underline-offset-2 hover:underline"
                      >
                        {o.id}
                      </Link>
                      <div className="text-xs text-[var(--muted)]">{o.customer_name || '—'}</div>
                    </td>
                    <td>
                      {o.status}
                      <div className="text-xs text-[var(--muted)]">{o.payment_status}</div>
                    </td>
                    <td>{money(o.total)}</td>
                  </tr>
                ))}
                {!recentOrders?.length ? (
                  <tr>
                    <td colSpan={3} className="text-[var(--muted)]">
                      No orders yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Low stock</h3>
            <Link href="/inventory" className="text-sm text-[var(--gold)]">
              Inventory
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {(lowStock || []).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/products/${p.id}`} className="font-medium hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td>{p.stock_qty ?? 0}</td>
                  </tr>
                ))}
                {!lowStock?.length ? (
                  <tr>
                    <td colSpan={2} className="text-[var(--muted)]">
                      No low-stock products.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
