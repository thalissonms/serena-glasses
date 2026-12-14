/**
 * Page: /admin/team — visualização de membros administradores do painel.
 */
import { TeamClient } from "@features/admin/components/team/TeamClient";
import { getAdminTeamProfiles } from "@features/admin/services/teamList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2TeamPage() {
  await requireAdmin("/admin/login");
  const admins = await getAdminTeamProfiles();
  return <TeamClient admins={admins} />;
}
