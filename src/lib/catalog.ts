import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { CollectionKey, Product } from '@/lib/types';
import seed from '@/data/products.json';

/** Preview catalogue used only when Supabase is not configured. Mirrors the seed migration. */
const demoProducts: Product[] = (seed as Omit<Product, 'id'>[]).map((p, i) => ({
  ...(p as Product),
  id: `demo-${String(i + 1).padStart(2, '0')}`,
}));

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) return demoProducts;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return (data ?? []) as unknown as Product[];
}

export async function fetchProduct(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured) return demoProducts.find((p) => p.id === id) ?? null;
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as unknown as Product) ?? null;
}

export async function fetchCustomizableProducts(collection: CollectionKey): Promise<Product[]> {
  const all = await fetchProducts();
  return all.filter((p) => p.collection === collection && p.is_customizable);
}
