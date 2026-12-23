/**
 * Lib: auth/admin — allowlist e validação de sessão administrativa via cookies.
 *
 * Lê `ADMIN_EMAILS` no servidor, valida sessão autenticada via `@supabase/ssr` e expõe
 * guards para Server Components (`requireAdmin`) e API Routes (`getAdminFromCookies`).
 *
 * Usado em: src/proxy.ts, shared/lib/auth/withAdmin.ts, páginas `/admin` e teamList.service.ts.
 */
import { redirect } from "next/navigation";
import { createSupabaseServerAuthClient } from "@shared/lib/supabase/server-auth";

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = getAdminEmails();
  if (list.length === 0) return false;
  return list.includes(email.toLowerCase());
}

export type AdminUser = { id: string; email: string };

export async function getAdminFromCookies(): Promise<AdminUser | null> {
  const supabase = await createSupabaseServerAuthClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) return null;

  return { id: user.id, email: user.email };
}

export async function requireAdmin(loginPath = "/admin/login"): Promise<AdminUser> {
  const admin = await getAdminFromCookies();
  if (!admin) redirect(loginPath);
  return admin;
}
