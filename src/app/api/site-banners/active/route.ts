/**
 * Endpoint `GET /api/site-banners/active` — retorna banners promocionais do topo vigentes.
 */
import { NextResponse } from "next/server";
import { getActiveSiteBanners } from "@features/admin/services/siteBannersList.service";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const banners = await getActiveSiteBanners();
    return NextResponse.json(banners);
  } catch (err) {
    console.error("[api/site-banners/active] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao carregar banners" }, { status: 500 });
  }
}
