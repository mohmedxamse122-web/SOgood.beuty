import { EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { ActivityLog } from '@/lib/types';

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim().toLowerCase();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300);
  let logs = (data || []) as ActivityLog[];
  if (q) {
    logs = logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.entity_type || '').toLowerCase().includes(q) ||
        (l.entity_id || '').toLowerCase().includes(q)
    );
  }

  return (
    <div>
      <PageHeader
        title="Activity & audit logs"
        description="Admin actions written via admin_log_activity and related RPCs."
      />

      <form className="mb-6 flex gap-3">
        <input
          className="input max-w-sm"
          name="q"
          defaultValue={params.q || ''}
          placeholder="Filter action / entity"
        />
        <button className="btn btn-ghost" type="submit">
          Search
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !logs.length ? (
        <EmptyState title="No activity yet" body="Admin mutations will appear here." />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>When</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Actor</th>
                <th>Meta</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap text-xs text-[var(--muted)]">
                    {shortDate(l.created_at)}
                  </td>
                  <td className="font-medium">{l.action}</td>
                  <td className="text-xs">
                    {l.entity_type || '—'}
                    {l.entity_id ? (
                      <div className="font-mono text-[var(--muted)]">{l.entity_id}</div>
                    ) : null}
                  </td>
                  <td className="font-mono text-xs">{l.actor_id?.slice(0, 8) || '—'}…</td>
                  <td className="max-w-xs truncate font-mono text-xs text-[var(--muted)]">
                    {JSON.stringify(l.meta || {})}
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
