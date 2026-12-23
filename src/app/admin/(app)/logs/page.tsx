/**
 * Page: /admin/logs — histórico paginado de logs operacionais da aplicação.
 *
 * Exige sessão administrativa, lê filtros/página via `searchParams` e delega a busca ao
 * serviço server-only `getAdminErrorLogs`.
 *
 * Usado em: Next.js App Router (`/admin/logs`).
 */
import { LogsClient } from "@features/admin/components/logs/LogsClient";
import { getAdminErrorLogs } from "@features/admin/services/logsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

interface LogsPageProps {
  searchParams: Promise<{
    page?: string;
    type?: string;
    q?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function AdminV2LogsPage({ searchParams }: LogsPageProps) {
  await requireAdmin("/admin/login");
  const sp = await searchParams;
  const rawPage = Number(sp.page ?? "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.trunc(rawPage) : 1;
  const eventType = sp.type ?? "all";
  const search = sp.q ?? "";
  const dateFrom = sp.from ?? "";
  const dateTo = sp.to ?? "";

  const data = await getAdminErrorLogs({
    page,
    pageSize: 30,
    eventType,
    search,
    dateFrom,
    dateTo,
  });

  return (
    <LogsClient
      data={data}
      initialFilters={{ eventType, search, dateFrom, dateTo }}
    />
  );
}
