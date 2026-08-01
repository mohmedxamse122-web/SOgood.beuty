import { updateSupportTicketAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { SupportTicket } from '@/lib/types';

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || 'open';
  const supabase = await createClient();
  let query = supabase
    .from('support_tickets')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  const tickets = (data || []) as SupportTicket[];

  return (
    <div>
      <PageHeader
        title="Support tickets"
        description="Customer support_tickets table. Clinic desk remains mobile-only."
      />

      <form className="mb-6 flex gap-3">
        <select className="input max-w-xs" name="status" defaultValue={status}>
          <option value="open">Open</option>
          <option value="pending">Pending</option>
          <option value="closed">Closed</option>
          <option value="all">All</option>
        </select>
        <button className="btn btn-ghost" type="submit">
          Filter
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !tickets.length ? (
        <EmptyState title="No tickets" body="Support tickets submitted from the app will show here." />
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <article
              key={t.id}
              className="rounded-xl border border-[var(--border)] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{t.subject}</h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {t.email || t.user_id || 'Guest'} · {shortDate(t.created_at)}
                  </p>
                </div>
                <Badge
                  tone={t.status === 'closed' ? 'good' : t.status === 'pending' ? 'warn' : 'gold'}
                >
                  {t.status}
                </Badge>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--ink)]">{t.body}</p>
              <form action={updateSupportTicketAction} className="mt-4 flex flex-wrap gap-3">
                <input type="hidden" name="id" value={t.id} />
                <select className="input max-w-xs" name="status" defaultValue={t.status}>
                  <option value="open">open</option>
                  <option value="pending">pending</option>
                  <option value="closed">closed</option>
                </select>
                <button type="submit" className="btn btn-primary">
                  Update status
                </button>
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
