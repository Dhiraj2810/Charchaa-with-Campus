import { createBrowserClient } from "@supabase/ssr";

/**
 * Creates a Supabase client for use in Client Components.
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    supabaseUrl.includes("your-project-ref") ||
    supabaseAnonKey === "your-supabase-anon-key"
  ) {
    throw new Error(
      "Supabase is not configured yet. Replace the placeholder values in .env.local with your Supabase project URL and anon key, then restart `npm run dev`."
    );
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
