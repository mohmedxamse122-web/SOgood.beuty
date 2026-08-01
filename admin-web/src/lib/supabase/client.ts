import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  // Allow Next build without secrets; runtime routes still need real values.
  return createBrowserClient(url || 'http://127.0.0.1:54321', key || 'public-anon-key');
}
