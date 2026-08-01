import { adjustRewardsAction } from '@/app/actions';
import { EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { Profile, RewardsLedgerRow } from '@/lib/types';

export default async function RewardsPage() {
  const supabase = await createClient();
  const { data: ledger, error } = await supabase
    .from('rewards_ledger')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  const { data: leaders } = await supabase
    .from('profiles')
    .select('id, email, name, points')
    .order('points', { ascending: false })
    .limit(20);

  const { data: customers } = await supabase
    .from('profiles')
    .select('id, email, name, points')
    .order('email')
    .limit(300);

  return (
    <div>
      <PageHeader
        title="Rewards"
        description="Uses rewards_ledger + profiles.points. admin_adjust_rewards keeps both in sync. Milestone 8 will add earn/redeem rules in the mobile app."
      />

      <form
        action={adjustRewardsAction}
        className="mb-8 grid max-w-3xl gap-4 rounded-xl border border-[var(--border)] bg-white p-5 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Customer
          </label>
          <select className="input" name="user_id" required defaultValue="">
            <option value="" disabled>
              Select customer
            </option>
            {((customers || []) as Profile[]).map((c) => (
              <option key={c.id} value={c.id}>
                {(c.email || c.name || c.id) + ` · ${c.points ?? 0} pts`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Points (+/−)
          </label>
          <input className="input" name="points" type="number" required defaultValue={10} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Reason
          </label>
          <input className="input" name="reason" required placeholder="Manual goodwill credit" />
        </div>
        <button type="submit" className="btn btn-primary sm:col-span-2 sm:w-fit">
          Adjust points
        </button>
      </form>

      <div className="mb-10 grid gap-6 lg:grid-cols-2">
        <section>
          <h3 className="mb-3 text-sm font-semibold">Top balances</h3>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {((leaders || []) as Profile[]).map((c) => (
                  <tr key={c.id}>
                    <td>{c.email || c.name || c.id.slice(0, 8)}</td>
                    <td>{c.points ?? 0}</td>
                  </tr>
                ))}
                {!leaders?.length ? (
                  <tr>
                    <td colSpan={2} className="text-[var(--muted)]">
                      No profiles yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold">Recent ledger</h3>
          {error ? (
            <p className="text-sm text-[#8B3A3A]">
              {error.message}
              {/admin_adjust|008/i.test(error.message)
                ? ' — apply supabase/migrations/008_admin_ops.sql'
                : ''}
            </p>
          ) : !(ledger || []).length ? (
            <EmptyState title="No ledger entries" />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>User</th>
                    <th>Pts</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {((ledger || []) as RewardsLedgerRow[]).map((r) => (
                    <tr key={r.id}>
                      <td className="text-xs text-[var(--muted)]">{shortDate(r.created_at)}</td>
                      <td className="font-mono text-xs">{r.user_id.slice(0, 8)}…</td>
                      <td>{r.points > 0 ? `+${r.points}` : r.points}</td>
                      <td className="text-sm">{r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
