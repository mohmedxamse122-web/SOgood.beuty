import { ProductForm } from '@/components/ProductForm';
import { PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';
import { notFound } from 'next/navigation';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: product } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (!product) notFound();
  const { data: categories } = await supabase.from('categories').select('*').order('sort_order');

  return (
    <div>
      <PageHeader title="Edit product" description={product.id} />
      <ProductForm product={product as Product} categories={(categories || []) as Category[]} />
    </div>
  );
}
