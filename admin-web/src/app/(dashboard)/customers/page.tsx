import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { Profile } from '@/lib/types';
import Link from 'next/link';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim().toLowerCase();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, name, phone, role, points, created_at')
    .order('created_at', { ascending: false })
    .limit(300);

  let customers = (data || []) as Profile[];
  if (q) {
    customers = customers.filter(
      (c) =>
        (c.email || '').toLowerCase().includes(q) ||
        (c.name || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Requires 007_admin_dashboard.sql (profiles_admin_select). Non-admins cannot list profiles."
      />

      <form className="mb-6 flex gap-3">
        <input
          className="input max-w-sm"
          name="q"
          defaultValue={params.q || ''}
          placeholder="Search name, email, phone"
        />
        <button className="btn btn-ghost" type="submit">
          Search
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">
          {error.message}
          {/policy|permission|rls/i.test(error.message)
            ? ' — apply supabase/migrations/007_admin_dashboard.sql'
            : ''}
        </p>
      ) : !customers.length ? (
        <EmptyState title="No customers found" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Points</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="font-medium">{c.name || '—'}</div>
                    <div className="font-mono text-xs text-[var(--muted)]">{c.id.slice(0, 8)}…</div>
                  </td>
                  <td>
                    <div>{c.email || '—'}</div>
                    <div className="text-xs text-[var(--muted)]">{c.phone || '—'}</div>
                    <div className="text-xs text-[var(--muted)]">{shortDate(c.created_at)}</div>
                  </td>
                  <td>
                    <Badge tone={c.role === 'admin' ? 'gold' : 'neutral'}>{c.role || 'customer'}</Badge>
                  </td>
                  <td>{c.points ?? 0}</td>
                  <td>
                    <Link
                      href={`/orders?q=${encodeURIComponent(c.email || c.id)}`}
                      className="text-sm underline"
                    >
                      View orders
                    </Link>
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
