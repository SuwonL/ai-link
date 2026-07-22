"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Production data layer entry point (not used by the default demo build).
 *
 * The app ships wired to `src/lib/store.ts`, a localStorage-backed store, so
 * it runs fully offline without any backend configuration. To move to a real
 * multi-device Supabase backend (see supabase/schema.sql + seed.sql):
 *   1. Set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (.env.example)
 *   2. Run the schema + seed against your Supabase project
 *   3. Replace the `store` calls in src/app/**\/*.tsx with equivalent
 *      supabase-js queries/mutations using this client (or the server client
 *      in server.ts for Server Components / Route Handlers)
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
  );
}
