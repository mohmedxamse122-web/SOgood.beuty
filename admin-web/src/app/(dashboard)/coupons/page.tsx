import { upsertCouponAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { Coupon } from '@/lib/types';

export default async function CouponsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', {
    ascending: false,
  });
  const coupons = (data || []) as Coupon[];

  return (
    <div>
      <PageHeader
        title="Coupons & promotions"
        description="Same coupons table used by mobile checkout (SOGOOD10, FREESHIP, …)."
      />

      <form
        action={upsertCouponAction}
        className="mb-8 grid max-w-3xl gap-4 rounded-xl border border-[var(--border)] bg-white p-5 sm:grid-cols-2"
      >
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">Code</label>
          <input className="input" name="code" required placeholder="SOGOOD10" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">Kind</label>
          <select className="input" name="kind" defaultValue="percent">
            <option value="percent">Percent</option>
            <option value="fixed">Fixed amount</option>
            <option value="free_ship">Free shipping</option>
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Value
          </label>
          <input className="input" name="value" type="number" step="0.01" defaultValue={10} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Max redemptions
          </label>
          <input className="input" name="max_redemptions" type="number" min={0} placeholder="Unlimited" />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="active" defaultChecked />
          Active
        </label>
        <button type="submit" className="btn btn-primary sm:col-span-2 sm:w-fit">
          Save coupon
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !coupons.length ? (
        <EmptyState title="No coupons" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Code</th>
                <th>Kind</th>
                <th>Value</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td className="font-mono font-medium">{c.code}</td>
                  <td>{c.kind}</td>
                  <td>{c.kind === 'percent' ? `${c.value}%` : c.value}</td>
                  <td>
                    <Badge tone={c.active ? 'good' : 'warn'}>
                      {c.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="text-xs text-[var(--muted)]">{shortDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
