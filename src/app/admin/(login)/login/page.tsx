/**
 * Page: /admin/login — tela de login do painel administrativo.
 */
import { AdminLoginClient } from "@features/admin/components/auth/AdminLoginClient";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError = error === "unauthorized" ? "Acesso restrito a administradores." : null;
  return <AdminLoginClient initialError={initialError} />;
}
