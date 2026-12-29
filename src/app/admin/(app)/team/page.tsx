/**
 * Page: /admin/team — visualização dos administradores permitidos pela env `ADMIN_EMAILS`.
 *
 * Exige sessão administrativa, consulta `getAdminTeamMembers()` no servidor e renderiza
 * o status real de cadastro, último acesso e MFA.
 *
 * Usado em: Next.js App Router (`/admin/team`).
 */
import { TeamClient } from "@features/admin/components/team/TeamClient";
import { getAdminTeamMembers } from "@features/admin/services/teamList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2TeamPage() {
  await requireAdmin("/admin/login");
  const { members, listError } = await getAdminTeamMembers();
  return <TeamClient members={members} listError={listError} />;
}
