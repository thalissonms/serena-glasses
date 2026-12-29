/**
 * Service: logsList — leitura paginada e filtrada de `public.error_logs`.
 *
 * Executa paginação server-side apoiada no índice `idx_error_logs_created_at`, além de
 * retornar tipos de evento recentes e contagem de erros críticos para os KPIs.
 *
 * Usado em: src/app/admin/(app)/logs/page.tsx e LogsClient.tsx.
 */
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface ErrorLog {
  id: string;
  created_at: string;
  event_type: string;
  error_message: string | null;
  payload: Record<string, unknown> | null;
}

export interface LogsListQuery {
  page?: number;
  pageSize?: number;
  eventType?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface LogsListResult {
  items: ErrorLog[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  eventTypes: string[];
  criticalCount: number;
}

const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 100;
const MAX_PAGE = 1000;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeSearch(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/[,%()*\\"'_]/g, " ").trim().slice(0, 120);
}

export async function getAdminErrorLogs(query: LogsListQuery = {}): Promise<LogsListResult> {
  const supabase = getSupabaseServer();
  const rawPageSize = Number.isFinite(query.pageSize) ? Math.trunc(query.pageSize!) : DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(Math.max(rawPageSize, 1), MAX_PAGE_SIZE);
  const rawPage = Number.isFinite(query.page) ? Math.trunc(query.page!) : 1;
  const requestedPage = Math.min(Math.max(rawPage, 1), MAX_PAGE);
  const eventType = query.eventType && query.eventType !== "all" ? query.eventType.trim() : "";
  const search = sanitizeSearch(query.search);
  const dateFrom = query.dateFrom && DATE_ONLY_RE.test(query.dateFrom) ? query.dateFrom : "";
  const dateTo = query.dateTo && DATE_ONLY_RE.test(query.dateTo) ? query.dateTo : "";

  let listQuery = supabase
    .from("error_logs")
    .select("id, created_at, event_type, error_message, payload", { count: "exact" })
    .order("created_at", { ascending: false });

  if (eventType) {
    listQuery = listQuery.eq("event_type", eventType);
  }
  if (dateFrom) {
    listQuery = listQuery.gte("created_at", `${dateFrom}T00:00:00.000-03:00`);
  }
  if (dateTo) {
    listQuery = listQuery.lte("created_at", `${dateTo}T23:59:59.999-03:00`);
  }
  if (search) {
    listQuery = listQuery.or(`error_message.ilike.%${search}%,event_type.ilike.%${search}%`);
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;

  const [{ data: raw, count }, { count: criticalCount }, { data: recentTypes }] = await Promise.all([
    listQuery.range(from, to),
    supabase
      .from("error_logs")
      .select("id", { count: "exact", head: true })
      .in("event_type", ["payment_error", "auth_error"]),
    supabase
      .from("error_logs")
      .select("event_type")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(requestedPage, totalPages);

  let rows = raw ?? [];
  if (requestedPage > totalPages && total > 0) {
    let fallbackQuery = supabase
      .from("error_logs")
      .select("id, created_at, event_type, error_message, payload")
      .order("created_at", { ascending: false });
    if (eventType) fallbackQuery = fallbackQuery.eq("event_type", eventType);
    if (dateFrom) fallbackQuery = fallbackQuery.gte("created_at", `${dateFrom}T00:00:00.000-03:00`);
    if (dateTo) fallbackQuery = fallbackQuery.lte("created_at", `${dateTo}T23:59:59.999-03:00`);
    if (search) fallbackQuery = fallbackQuery.or(`error_message.ilike.%${search}%,event_type.ilike.%${search}%`);
    const fallbackFrom = (safePage - 1) * pageSize;
    const { data: fallbackRows } = await fallbackQuery.range(fallbackFrom, fallbackFrom + pageSize - 1);
    rows = fallbackRows ?? [];
  }

  const items: ErrorLog[] = rows.map((r) => ({
    id: r.id,
    created_at: r.created_at ?? "",
    event_type: r.event_type ?? "system",
    error_message: r.error_message ?? null,
    payload: (r.payload as Record<string, unknown> | null) ?? null,
  }));

  const eventTypes = Array.from(
    new Set((recentTypes ?? []).map((r) => r.event_type).filter(Boolean)),
  ).sort();

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    eventTypes,
    criticalCount: criticalCount ?? 0,
  };
}
