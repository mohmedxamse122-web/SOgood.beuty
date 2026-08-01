import { upsertCategoryAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/lib/types';

export default async function CategoriesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  const categories = (data || []) as Category[];

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Active categories are visible in the mobile shop filters."
      />

      <form
        action={upsertCategoryAction}
        className="mb-8 grid max-w-3xl gap-4 rounded-xl border border-[var(--border)] bg-white p-5 sm:grid-cols-2"
      >
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">ID</label>
          <input className="input" name="id" required placeholder="skincare" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Name
          </label>
          <input className="input" name="name" required placeholder="Skincare" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Sort order
          </label>
          <input className="input" name="sort_order" type="number" defaultValue={0} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Image URL
          </label>
          <input className="input" name="image" />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="active" defaultChecked />
          Active
        </label>
        <button type="submit" className="btn btn-primary sm:col-span-2 sm:w-fit">
          Save category
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !categories.length ? (
        <EmptyState title="No categories" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Sort</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="font-mono text-xs">{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.sort_order}</td>
                  <td>
                    <Badge tone={c.active ? 'good' : 'warn'}>
                      {c.active ? 'Active' : 'Inactive'}
                    </Badge>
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
