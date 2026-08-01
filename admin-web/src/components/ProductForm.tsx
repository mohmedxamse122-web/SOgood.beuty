import { upsertProductAction } from '@/app/actions';
import type { Category, Product } from '@/lib/types';

export function ProductForm({
  product,
  categories,
}: {
  product?: Product | null;
  categories: Category[];
}) {
  const isNew = !product;
  return (
    <form
      action={upsertProductAction}
      className="max-w-2xl space-y-5 rounded-xl border border-[var(--border)] bg-white p-6"
    >
      <div>
        <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">ID</label>
        <input
          className="input"
          name="id"
          required
          defaultValue={product?.id || ''}
          readOnly={!isNew}
          placeholder="sg-serum-01"
        />
      </div>
      <div>
        <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">Name</label>
        <input className="input" name="name" required defaultValue={product?.name || ''} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Category
          </label>
          <select
            className="input"
            name="category"
            defaultValue={product?.category || categories[0]?.name || 'Skincare'}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
            {!categories.length ? <option value="Skincare">Skincare</option> : null}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">SKU</label>
          <input className="input" name="sku" defaultValue={product?.sku || ''} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Price
          </label>
          <input
            className="input"
            name="price"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={product?.price ?? 0}
          />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Stock qty
          </label>
          <input
            className="input"
            name="stock_qty"
            type="number"
            min="0"
            defaultValue={product?.stock_qty ?? 0}
          />
        </div>
      </div>
      <div>
        <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
          Image URL
        </label>
        <input className="input" name="image" defaultValue={product?.image || ''} />
      </div>
      <div>
        <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
          Description
        </label>
        <textarea
          className="input min-h-28"
          name="description"
          defaultValue={product?.description || product?.short_description || ''}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="archived" defaultChecked={Boolean(product?.archived)} />
        Archived
      </label>
      <button type="submit" className="btn btn-primary">
        {isNew ? 'Create product' : 'Save changes'}
      </button>
    </form>
  );
}
