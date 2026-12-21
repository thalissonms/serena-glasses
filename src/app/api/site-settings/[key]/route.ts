/**
 * API Route: GET /api/site-settings/[key] — lê configuração pública validada pelo schema da chave.
 *
 * Valida `key` via `isSettingKey` (prevenindo prototype keys) e retorna 404 se ausente.
 *
 * Usado em: useSiteSetting (vitrine e checkout).
 */
import { NextResponse } from "next/server";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { isSettingKey } from "@shared/schemas/siteSettings.schema";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;

  if (!isSettingKey(key)) {
    return NextResponse.json({ error: "Unknown setting key" }, { status: 404 });
  }

  try {
    const value = await getSetting(key);
    if (value === null) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ key, value });
  } catch (err) {
    console.error("[api/site-settings] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao carregar configuração" }, { status: 500 });
  }
}
