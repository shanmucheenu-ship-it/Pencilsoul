import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your-project-id") || supabaseAnonKey.includes("your-anon-public-key")) {
  console.warn(
    "Supabase credentials are not configured yet. " +
    "Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
  );
}

// Fallback to placeholder values if env is not set to prevent runtime crashes during initial run
export const supabase = createClient(
  supabaseUrl && !supabaseUrl.includes("your-project-id") ? supabaseUrl : 'https://placeholder.supabase.co',
  supabaseAnonKey && !supabaseAnonKey.includes("your-anon-public-key") ? supabaseAnonKey : 'placeholder-key'
);
