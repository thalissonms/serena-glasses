/**
 * Service: getAdminErrorLogs — busca últimos registros de `error_logs` e tipos de evento.
 */
import type { ErrorLog } from "@features/admin/components/logs/LogsClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getAdminErrorLogs(): Promise<{
  logs: ErrorLog[];
  eventTypes: string[];
}> {
  const { data: raw } = await getSupabaseServer()
    .from("error_logs")
    .select("id, created_at, event_type, error_message, payload")
    .order("created_at", { ascending: false })
    .limit(200);

  const logs: ErrorLog[] = (raw ?? []).map((r) => ({
    id: r.id,
    created_at: r.created_at ?? "",
    event_type: r.event_type ?? "system",
    error_message: r.error_message ?? null,
    payload: (r.payload as Record<string, unknown> | null) ?? null,
  }));

  const eventTypes = Array.from(new Set(logs.map((l) => l.event_type))).sort();
  return { logs, eventTypes };
}
