/**
 * Route: DELETE /api/admin/logs — remove registros antigos de `error_logs` sob demanda.
 *
 * Valida parâmetro `days` (1..365, padrão 30) com Zod e exclui entradas anteriores ao corte
 * retornando a contagem exata removida.
 *
 * Usado em: features/admin/components/logs/LogsClient.tsx.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const deleteLogsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
});

export const DELETE = withAdmin(async (req) => {
  const rawDays = req.nextUrl.searchParams.get("days");
  const parsed = deleteLogsQuerySchema.safeParse({
    days: rawDays === null ? undefined : rawDays,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parâmetro days inválido (esperado inteiro entre 1 e 365)." },
      { status: 400 },
    );
  }

  const { days } = parsed.data;
  const cutoffIso = new Date(Date.now() - days * 86_400_000).toISOString();

  const { count, error } = await getSupabaseServer()
    .from("error_logs")
    .delete({ count: "exact" })
    .lt("created_at", cutoffIso);

  if (error) {
    console.error("[admin/logs DELETE] supabase error:", error.message);
    return NextResponse.json({ error: "Falha ao limpar logs antigos." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deleted: count ?? 0, days, cutoff: cutoffIso });
});
