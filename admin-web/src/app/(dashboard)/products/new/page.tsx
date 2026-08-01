import { ProductForm } from '@/components/ProductForm';
import { PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/lib/types';

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data } = await supabase.from('categories').select('*').order('sort_order');
  return (
    <div>
      <PageHeader title="New product" description="Stable product IDs are required." />
      <ProductForm categories={(data || []) as Category[]} />
    </div>
  );
}
