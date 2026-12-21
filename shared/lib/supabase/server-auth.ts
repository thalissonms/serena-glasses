/**
 * Lib: supabase/server-auth — cliente Supabase SSR com leitura e escrita de cookies de sessão.
 *
 * Usado em Server Components, Route Handlers e helpers de autenticação para validar o usuário logado.
 *
 * Usado em: shared/lib/auth/admin.ts.
 */
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@shared/lib/supabase/database.types";

export async function createSupabaseServerAuthClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias.");
  }

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, {
              ...options,
              httpOnly: options.httpOnly ?? true,
              secure: options.secure ?? process.env.NODE_ENV === "production",
              sameSite: options.sameSite ?? "lax",
              path: options.path ?? "/",
            }),
          );
        } catch {
        }
      },
    },
  });
}
