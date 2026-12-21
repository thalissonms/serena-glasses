/**
 * Lib: supabase/client — cliente browser Supabase com persistência de sessão via cookies.
 *
 * Utiliza exclusivamente a anon key pública; nunca usar para bypass de RLS.
 *
 * Usado em: login administrativo (/admin/login).
 */
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@shared/lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias.");
}

export const supabase = createBrowserClient<Database>(url, anonKey);
