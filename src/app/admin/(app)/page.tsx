/**
 * Page: /admin — dashboard principal do painel administrativo.
 */
import { DashboardClient } from "@features/admin/components/dashboard/DashboardClient";
import { getDashboardV2Data, getMeHealthCached } from "@features/admin/services/dashboard.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function AdminV2Dashboard() {
  await requireAdmin("/admin/login");
  const [data, health] = await Promise.all([getDashboardV2Data(), getMeHealthCached()]);
  return <DashboardClient data={data} health={health} />;
}
