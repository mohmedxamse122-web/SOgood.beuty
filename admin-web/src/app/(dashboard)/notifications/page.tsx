import { sendNotificationAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { NotificationCampaign, Profile } from '@/lib/types';

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { count: tokenCount } = await supabase
    .from('push_tokens')
    .select('*', { count: 'exact', head: true });

  const { data: campaigns, error } = await supabase
    .from('notification_campaigns')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  const { data: customers } = await supabase
    .from('profiles')
    .select('id, email, name')
    .eq('role', 'customer')
    .order('email')
    .limit(200);

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Admin compose UI for the existing notify Edge Function + push_tokens. Full rewards/notification product flows land in Milestone 8 — this table is shared history."
      />

      <div className="mb-6 rounded-xl border border-[var(--border)] bg-white p-4 text-sm text-[var(--muted)]">
        Registered push tokens: <strong className="text-[var(--ink)]">{tokenCount ?? 0}</strong>
        . Requires deployed <code>notify</code> function and mobile push registration (M8 polish).
      </div>

      <form
        action={sendNotificationAction}
        className="mb-8 max-w-2xl space-y-4 rounded-xl border border-[var(--border)] bg-white p-5"
      >
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Title
          </label>
          <input className="input" name="title" required placeholder="SO GOOD update" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Body
          </label>
          <textarea className="input min-h-24" name="body" required placeholder="Message…" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Audience
          </label>
          <select className="input" name="audience" defaultValue="all">
            <option value="all">All devices with tokens</option>
            <option value="user">Single user</option>
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Target user (if single)
          </label>
          <select className="input" name="target_user_id" defaultValue="">
            <option value="">—</option>
            {((customers || []) as Profile[]).map((c) => (
              <option key={c.id} value={c.id}>
                {c.email || c.name || c.id}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">
          Send push
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">
          {error.message}
          {/relation|does not exist|schema cache/i.test(error.message)
            ? ' — apply supabase/migrations/008_admin_ops.sql'
            : ''}
        </p>
      ) : !(campaigns || []).length ? (
        <EmptyState title="No campaigns yet" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>When</th>
                <th>Message</th>
                <th>Audience</th>
                <th>Status</th>
                <th>Sent</th>
              </tr>
            </thead>
            <tbody>
              {((campaigns || []) as NotificationCampaign[]).map((c) => (
                <tr key={c.id}>
                  <td className="text-xs text-[var(--muted)]">{shortDate(c.created_at)}</td>
                  <td>
                    <div className="font-medium">{c.title}</div>
                    <div className="text-sm text-[var(--muted)]">{c.body}</div>
                    {c.error_message ? (
                      <div className="mt-1 text-xs text-[#8B3A3A]">{c.error_message}</div>
                    ) : null}
                  </td>
                  <td className="text-xs">
                    {c.audience}
                    {c.target_user_id ? (
                      <div className="font-mono text-[var(--muted)]">
                        {c.target_user_id.slice(0, 8)}…
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <Badge
                      tone={
                        c.status === 'sent' ? 'good' : c.status === 'failed' ? 'bad' : 'warn'
                      }
                    >
                      {c.status}
                    </Badge>
                  </td>
                  <td>{c.sent_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
