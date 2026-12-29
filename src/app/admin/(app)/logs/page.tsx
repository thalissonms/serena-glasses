/**
 * Page: /admin/logs — histórico paginado de logs operacionais da aplicação.
 *
 * Exige sessão administrativa, normaliza e valida filtros/página via Zod e delega a busca ao
 * serviço server-only `getAdminErrorLogs`.
 *
 * Usado em: Next.js App Router (`/admin/logs`).
 */
import { z } from "zod";
import { LogsClient } from "@features/admin/components/logs/LogsClient";
import { getAdminErrorLogs } from "@features/admin/services/logsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";
import { firstSearchParam } from "@shared/utils/searchParams";

export const dynamic = "force-dynamic";

const dateParamSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .or(z.literal(""))
  .catch("");

const logsSearchParamsSchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).catch(1),
  type: z.string().trim().max(80).catch("all"),
  q: z.string().trim().max(120).catch(""),
  from: dateParamSchema,
  to: dateParamSchema,
});

interface LogsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminV2LogsPage({ searchParams }: LogsPageProps) {
  await requireAdmin("/admin/login");
  const sp = await searchParams;
  const parsed = logsSearchParamsSchema.parse({
    page: firstSearchParam(sp.page),
    type: firstSearchParam(sp.type),
    q: firstSearchParam(sp.q),
    from: firstSearchParam(sp.from),
    to: firstSearchParam(sp.to),
  });

  const eventType = parsed.type || "all";
  const data = await getAdminErrorLogs({
    page: parsed.page,
    pageSize: 30,
    eventType,
    search: parsed.q,
    dateFrom: parsed.from,
    dateTo: parsed.to,
  });

  return (
    <LogsClient
      data={data}
      initialFilters={{
        eventType,
        search: parsed.q,
        dateFrom: parsed.from,
        dateTo: parsed.to,
      }}
    />
  );
}
