/**
 * Page: /admin/analytics — métricas consolidadas de vendas dos últimos 30 dias.
 */
import { AnalyticsClient } from "@features/admin/components/analytics/AnalyticsClient";
import { getAdminAnalytics } from "@features/admin/services/analytics.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2AnalyticsPage() {
  await requireAdmin("/admin/login");
  const summary = await getAdminAnalytics();

  return (
    <AnalyticsClient
      dailyRevenue={summary.dailyRevenue}
      totalRevenue={summary.totalRevenue}
      totalOrders={summary.totalOrders}
      avgOrderValue={summary.avgOrderValue}
    />
  );
}
