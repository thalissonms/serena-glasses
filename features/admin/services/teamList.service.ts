/**
 * Service: getAdminTeamProfiles — lista administradores cadastrados com e-mail e nome.
 */
import type { AdminProfile } from "@features/admin/components/team/TeamClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getAdminTeamProfiles(): Promise<AdminProfile[]> {
  const supabase = getSupabaseServer();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, role, created_at")
    .eq("role", "admin")
    .order("created_at", { ascending: false })
    .limit(50);

  const ids = (profiles ?? []).map((p) => p.id);
  const { data: users } =
    ids.length > 0
      ? await supabase.from("users").select("id, email, name").in("id", ids)
      : { data: [] };

  const userById: Record<string, { email: string | null; name: string | null }> = {};
  for (const u of users ?? []) {
    if (u.id) userById[u.id] = { email: u.email ?? null, name: u.name ?? null };
  }

  return (profiles ?? []).map((p) => ({
    id: p.id,
    email: userById[p.id]?.email ?? null,
    full_name: userById[p.id]?.name ?? null,
    role: p.role ?? "admin",
    created_at: p.created_at ?? null,
  }));
}
