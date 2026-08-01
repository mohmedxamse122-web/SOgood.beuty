import Link from 'next/link';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';
import { ORDER_STATUSES, type Order } from '@/lib/types';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim().toLowerCase();
  const status = params.status || 'all';
  const supabase = await createClient();
  let query = supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200);
  if (status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  let orders = (data || []) as Order[];
  if (q) {
    orders = orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (o.customer_name || '').toLowerCase().includes(q) ||
        (o.phone || '').toLowerCase().includes(q) ||
        (o.address || '').toLowerCase().includes(q) ||
        (o.user_email || '').toLowerCase().includes(q)
    );
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Status and tracking updates go through admin_update_order (RLS + RPC)."
      />

      <form className="mb-6 flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          name="q"
          defaultValue={params.q || ''}
          placeholder="Search id, name, phone, address"
        />
        <select className="input max-w-xs" name="status" defaultValue={status}>
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn btn-ghost" type="submit">
          Filter
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !orders.length ? (
        <EmptyState title="No orders" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Fulfillment</th>
                <th>Payment</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/orders/${o.id}`} className="font-medium hover:underline">
                      {o.id}
                    </Link>
                    <div className="text-xs text-[var(--muted)]">{shortDate(o.created_at)}</div>
                  </td>
                  <td>
                    {o.customer_name || o.user_email || '—'}
                    <div className="text-xs text-[var(--muted)]">{o.phone}</div>
                  </td>
                  <td>
                    <Badge>{o.status}</Badge>
                  </td>
                  <td>
                    <Badge
                      tone={
                        o.payment_status === 'paid'
                          ? 'good'
                          : o.payment_status === 'failed'
                            ? 'bad'
                            : 'warn'
                      }
                    >
                      {o.payment_status}
                    </Badge>
                  </td>
                  <td>{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
