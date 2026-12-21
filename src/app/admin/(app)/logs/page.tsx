/**
 * Page: /admin/logs — histórico de logs de erro da aplicação.
 */
import { LogsClient } from "@features/admin/components/logs/LogsClient";
import { getAdminErrorLogs } from "@features/admin/services/logsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2LogsPage() {
  await requireAdmin("/admin/login");
  const { logs, eventTypes } = await getAdminErrorLogs();
  return <LogsClient logs={logs} eventTypes={eventTypes} />;
}
