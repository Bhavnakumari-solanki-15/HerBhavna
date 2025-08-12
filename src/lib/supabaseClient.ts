import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Prefer environment variables, but fall back to provided values for convenience
// You can override these by creating a `.env.local` with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "https://crfsxghcplymwjjzqxqr.supabase.co") as string;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyZnN4Z2hjcGx5bXdqanpxeHFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NDk1OTcsImV4cCI6MjA3MDMyNTU5N30.NSLAZqUNvwVsk31Nb2GUrSsKOiB9nabCQ23d40AboS4") as string;

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  // eslint-disable-next-line no-console
  console.warn(
    "Using fallback Supabase credentials from code. For production, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local"
  );
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;


