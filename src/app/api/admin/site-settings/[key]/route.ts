/**
 * API Route: PATCH /api/admin/site-settings/[key] — atualiza configuração global do site.
 *
 * Protegida por `withAdmin`, valida `key` com `isSettingKey`, valida payload via Zod e limpa cache de manutenção.
 *
 * Usado em: /admin/settings, /admin/popups, /admin/integrations/pixels e /admin/integrations/whatsapp.
 */
import { NextResponse } from "next/server";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { logSystemError } from "@shared/lib/errorLog";
import { invalidateMaintenanceCache } from "@shared/lib/maintenance";
import type { Json } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { isSettingKey, SETTING_SCHEMAS } from "@shared/schemas/siteSettings.schema";

export const PATCH = withAdmin<{ key: string }>(async (req, { params }) => {
  const { key } = await params;

  if (!isSettingKey(key)) {
    return NextResponse.json({ error: "Unknown setting key" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const schema = SETTING_SCHEMAS[key];
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { error } = await getSupabaseServer()
    .from("site_settings")
    .upsert(
      { key, value: parsed.data as NonNullable<Json>, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );

  if (error) {
    void logSystemError({
      source: "api/admin/site-settings/[key]",
      eventType: "admin.site_settings.upsert_failed",
      error,
      context: { key },
    });
    return NextResponse.json({ error: "Erro ao salvar configuração" }, { status: 500 });
  }
  if (key === "maintenance") {
    invalidateMaintenanceCache();
  }
  return NextResponse.json({ ok: true });
});
