import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Lazy initialization keeps the existing mock-data demo usable without credentials.
let client: SupabaseClient | undefined;

export function getSupabaseClient(): SupabaseClient {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local');
  }

  if (!client) client = createClient(url, anonKey);
  return client;
}
