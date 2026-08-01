import Link from 'next/link';
import { setProductArchivedAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { money } from '@/lib/format';
import type { Product } from '@/lib/types';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; show?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim().toLowerCase();
  const showArchived = params.show === 'archived';
  const supabase = await createClient();

  let query = supabase.from('products').select('*').order('updated_at', { ascending: false });
  if (!showArchived) query = query.eq('archived', false);
  const { data, error } = await query;
  let products = (data || []) as Product[];
  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Catalog CRUD uses the same products table and admin RLS as mobile."
        action={
          <Link href="/products/new" className="btn btn-primary">
            New product
          </Link>
        }
      />

      <form className="mb-6 flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          name="q"
          defaultValue={params.q || ''}
          placeholder="Search name, id, sku, category"
        />
        <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <input type="checkbox" name="show" value="archived" defaultChecked={showArchived} />
          Show archived
        </label>
        <button className="btn btn-ghost" type="submit">
          Filter
        </button>
      </form>

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !products.length ? (
        <EmptyState title="No products" body="Create a product or adjust filters." />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/products/${p.id}`} className="font-medium hover:underline">
                      {p.name}
                    </Link>
                    <div className="text-xs text-[var(--muted)]">{p.id}</div>
                  </td>
                  <td>{p.category}</td>
                  <td>{money(p.price)}</td>
                  <td>{p.stock_qty ?? 0}</td>
                  <td>
                    <Badge tone={p.archived ? 'warn' : p.in_stock ? 'good' : 'bad'}>
                      {p.archived ? 'Archived' : p.in_stock ? 'In stock' : 'Out'}
                    </Badge>
                  </td>
                  <td>
                    <form action={setProductArchivedAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="archived" value={p.archived ? 'false' : 'true'} />
                      <button type="submit" className="text-xs font-medium underline">
                        {p.archived ? 'Restore' : 'Archive'}
                      </button>
                    </form>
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
