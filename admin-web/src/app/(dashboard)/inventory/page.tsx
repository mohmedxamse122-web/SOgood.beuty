import { updateStockAction } from '@/app/actions';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import type { Product } from '@/lib/types';
import Link from 'next/link';

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ low?: string }>;
}) {
  const params = await searchParams;
  const lowOnly = params.low === '1';
  const supabase = await createClient();
  let query = supabase
    .from('products')
    .select('id, name, stock_qty, in_stock, archived, category')
    .eq('archived', false)
    .order('stock_qty', { ascending: true });
  if (lowOnly) query = query.lte('stock_qty', 5);
  const { data, error } = await query;
  const products = (data || []) as Product[];

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Adjust stock quantities. Negative stock is blocked by the database check."
        action={
          <Link href={lowOnly ? '/inventory' : '/inventory?low=1'} className="btn btn-ghost">
            {lowOnly ? 'Show all' : 'Low stock only'}
          </Link>
        }
      />

      {error ? (
        <p className="text-sm text-[#8B3A3A]">{error.message}</p>
      ) : !products.length ? (
        <EmptyState title="No products" />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
                <th>Update qty</th>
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
                  <td>
                    <Badge tone={(p.stock_qty ?? 0) <= 5 ? 'warn' : 'good'}>
                      {(p.stock_qty ?? 0) <= 5 ? 'Low' : 'OK'} · {p.stock_qty ?? 0}
                    </Badge>
                  </td>
                  <td>
                    <form action={updateStockAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <input
                        className="input max-w-24"
                        name="stock_qty"
                        type="number"
                        min={0}
                        defaultValue={p.stock_qty ?? 0}
                      />
                      <button type="submit" className="btn btn-ghost">
                        Save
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
