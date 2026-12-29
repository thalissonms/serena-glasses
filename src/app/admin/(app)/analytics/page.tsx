/**
 * Page: /admin/analytics — métricas reais de vendas, breakdown e top produtos por período.
 *
 * Valida o query param `period` (`7d`, `30d`, `90d`, `total`) e carrega agregações no servidor.
 *
 * Usado em: Sidebar → Visão Geral → Analytics.
 */
import { AnalyticsClient } from "@features/admin/components/analytics/AnalyticsClient";
import { analyticsPeriodSchema } from "@features/admin/schemas/ordersAdmin.schema";
import { getAdminAnalytics } from "@features/admin/services/analytics.service";
import { requireAdmin } from "@shared/lib/auth/admin";
import { firstSearchParam } from "@shared/utils/searchParams";

export const dynamic = "force-dynamic";

export default async function AdminV2AnalyticsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("/admin/login");
  const sp = await props.searchParams;
  const period = analyticsPeriodSchema.parse(firstSearchParam(sp.period));
  const summary = await getAdminAnalytics(period);

  return <AnalyticsClient summary={summary} />;
}
