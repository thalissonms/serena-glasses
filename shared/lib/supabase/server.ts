/**
 * Lib: supabase/server — singleton lazy do cliente Supabase com service_role (bypassa RLS).
 *
 * Server-only. Valida variáveis de ambiente obrigatórias antes de instanciar `<Database>`.
 *
 * Usado em: API routes, Server Components e services administrativos/públicos.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@shared/lib/supabase/database.types";

let instance: SupabaseClient<Database> | null = null;

export function getSupabaseServer(): SupabaseClient<Database> {
  if (!instance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceRoleKey) {
      throw new Error("Variáveis NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.");
    }
    instance = createClient<Database>(url, serviceRoleKey);
  }
  return instance;
}
