import {
  refundPaymentAction,
  updateOrderStatusAction,
  updateOrderTrackingAction,
} from '@/app/actions';
import { Badge, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';
import { ORDER_STATUSES, type Order, type OrderItem, type Payment } from '@/lib/types';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase.from('orders').select('*').eq('id', id).maybeSingle();
  if (!order) notFound();
  const o = order as Order;

  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true });
  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: false });
  const { data: events } = await supabase
    .from('order_events')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true });

  return (
    <div>
      <PageHeader
        title={o.id}
        description={`${shortDate(o.created_at)} · ${o.customer_name || o.user_email || 'Customer'}`}
        action={
          <Link href="/orders" className="btn btn-ghost">
            Back
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Badge>{o.status}</Badge>
        <Badge
          tone={
            o.payment_status === 'paid' ? 'good' : o.payment_status === 'failed' ? 'bad' : 'warn'
          }
        >
          Payment: {o.payment_status}
        </Badge>
        <Badge tone="gold">{money(o.total)}</Badge>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-white p-5">
          <h3 className="text-sm font-semibold">Update status</h3>
          <form action={updateOrderStatusAction} className="mt-4 flex flex-wrap gap-3">
            <input type="hidden" name="order_id" value={o.id} />
            <select className="input max-w-xs" name="status" defaultValue={o.status}>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input className="input max-w-sm" name="note" placeholder="Note (optional)" />
            <button type="submit" className="btn btn-primary">
              Save status
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-white p-5">
          <h3 className="text-sm font-semibold">Tracking</h3>
          <form action={updateOrderTrackingAction} className="mt-4 space-y-3">
            <input type="hidden" name="order_id" value={o.id} />
            <input
              className="input"
              name="carrier"
              placeholder="Carrier"
              defaultValue={o.carrier || ''}
            />
            <input
              className="input"
              name="tracking_number"
              placeholder="Tracking number"
              defaultValue={o.tracking_number || ''}
            />
            <input
              className="input"
              name="tracking_url"
              placeholder="Tracking URL"
              defaultValue={o.tracking_url || ''}
            />
            <button type="submit" className="btn btn-primary">
              Save tracking
            </button>
          </form>
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-[var(--border)] bg-white p-5">
        <h3 className="text-sm font-semibold">Ship to</h3>
        <p className="mt-2 text-sm">{o.address}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{o.phone}</p>
        {o.notes ? <p className="mt-3 text-sm text-[var(--muted)]">Notes: {o.notes}</p> : null}
        <p className="mt-3 text-sm">
          Subtotal {money(o.subtotal)} · Shipping {money(o.shipping)} · Discount{' '}
          {money(o.discount)} · <strong>Total {money(o.total)}</strong>
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Method: {o.payment_method}
          {o.payment_ref ? ` · Ref: ${o.payment_ref}` : ''}
        </p>
      </section>

      <section className="mt-6">
        <h3 className="mb-3 text-sm font-semibold">Line items</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Line</th>
              </tr>
            </thead>
            <tbody>
              {((items || []) as OrderItem[]).map((line) => (
                <tr key={line.id}>
                  <td>{line.product_name}</td>
                  <td>{line.qty}</td>
                  <td>{money(line.unit_price)}</td>
                  <td>{money(line.line_total)}</td>
                </tr>
              ))}
              {!items?.length ? (
                <tr>
                  <td colSpan={4} className="text-[var(--muted)]">
                    No line items rows (legacy order may only have jsonb items).
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6">
        <h3 className="mb-3 text-sm font-semibold">Payments</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Ref</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {((payments || []) as Payment[]).map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.provider}/{p.method}
                    {p.last4 ? ` · ${p.brand || 'card'} •••• ${p.last4}` : ''}
                  </td>
                  <td>{p.status}</td>
                  <td>{money(p.amount, p.currency?.toUpperCase() || 'USD')}</td>
                  <td className="font-mono text-xs">{p.provider_ref || '—'}</td>
                  <td>
                    {p.status === 'paid' ? (
                      <form action={refundPaymentAction}>
                        <input type="hidden" name="order_id" value={o.id} />
                        <input type="hidden" name="note" value="Refunded from order detail" />
                        <button type="submit" className="text-xs font-medium text-[#8B3A3A] underline">
                          Refund
                        </button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!payments?.length ? (
                <tr>
                  <td colSpan={5} className="text-[var(--muted)]">
                    No payment rows linked (COD may still show order payment_status only).
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      {events?.length ? (
        <section className="mt-6">
          <h3 className="mb-3 text-sm font-semibold">Timeline</h3>
          <ul className="space-y-2 text-sm text-[var(--muted)]">
            {events.map((e) => (
              <li key={e.id}>
                {shortDate(e.created_at)} · {e.status}
                {e.note ? ` — ${e.note}` : ''}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
