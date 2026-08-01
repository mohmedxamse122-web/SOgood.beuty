import Link from 'next/link';
import { refundPaymentAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';
import type { Payment } from '@/lib/types';

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || 'all';
  const supabase = await createClient();
  let query = supabase
    .from('payments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  const payments = (data || []) as Payment[];

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Refunds call the existing refund-payment Edge Function (Stripe server-side). No service-role key in the browser."
      />

      <form className="mb-6 flex gap-3">
        <select className="input max-w-xs" name="status" defaultValue={status}>
          {['all', 'pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded'].map((s) => (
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
      ) : !payments.length ? (
        <EmptyState title="No payments" body="Cloud checkouts create payment rows via Edge Functions." />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>When</th>
                <th>Provider</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Order</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="text-xs text-[var(--muted)]">{shortDate(p.created_at)}</td>
                  <td>
                    {p.provider}/{p.method}
                    <div className="font-mono text-xs text-[var(--muted)]">
                      {p.provider_ref || p.id.slice(0, 8)}
                    </div>
                  </td>
                  <td>
                    <Badge
                      tone={
                        p.status === 'paid'
                          ? 'good'
                          : p.status === 'refunded'
                            ? 'gold'
                            : p.status === 'failed'
                              ? 'bad'
                              : 'warn'
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                  <td>{money(p.amount, p.currency?.toUpperCase() || 'USD')}</td>
                  <td>
                    {p.order_id ? (
                      <Link href={`/orders/${p.order_id}`} className="hover:underline">
                        {p.order_id}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {p.status === 'paid' && p.order_id ? (
                      <form action={refundPaymentAction}>
                        <input type="hidden" name="order_id" value={p.order_id} />
                        <input type="hidden" name="note" value="Refunded from payments list" />
                        <button type="submit" className="text-xs font-medium text-[#8B3A3A] underline">
                          Refund
                        </button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
