import { setReviewApprovedAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { shortDate } from '@/lib/format';
import type { Review } from '@/lib/types';

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || 'pending';
  const supabase = await createClient();
  let query = supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(200);
  if (status === 'pending') query = query.eq('approved', false);
  if (status === 'approved') query = query.eq('approved', true);
  const { data, error } = await query;
  const reviews = (data || []) as Review[];

  return (
    <div>
      <PageHeader
        title="Reviews"
        description="Moderate product reviews. Approved reviews are visible to customers."
      />

      <form className="mb-6 flex gap-3">
        <select className="input max-w-xs" name="status" defaultValue={status}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="all">All</option>
        </select>
        <button className="btn btn-ghost" type="submit">
          Filter
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !reviews.length ? (
        <EmptyState title="No reviews" body="Customer reviews will appear here for moderation." />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-xs">{r.product_id}</td>
                  <td>{r.rating}/5</td>
                  <td>
                    <div className="font-medium">{r.title || '—'}</div>
                    <div className="text-sm text-[var(--muted)]">{r.body}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{shortDate(r.created_at)}</div>
                  </td>
                  <td>
                    <Badge tone={r.approved ? 'good' : 'warn'}>
                      {r.approved ? 'Approved' : 'Pending'}
                    </Badge>
                  </td>
                  <td className="space-y-2">
                    {!r.approved ? (
                      <form action={setReviewApprovedAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="approved" value="true" />
                        <button type="submit" className="text-xs font-medium underline">
                          Approve
                        </button>
                      </form>
                    ) : (
                      <form action={setReviewApprovedAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="approved" value="false" />
                        <button type="submit" className="text-xs font-medium underline">
                          Unapprove
                        </button>
                      </form>
                    )}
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
