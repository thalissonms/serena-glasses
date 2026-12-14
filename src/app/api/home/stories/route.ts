/**
 * Endpoint `GET /api/home/stories` — retorna stories ativos agendados localizados por idioma.
 */
import { NextResponse } from "next/server";
import { getPublicHomeStories } from "@features/home/services/homeStoriesPublic.service";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang") ?? "pt";
  try {
    const stories = await getPublicHomeStories(lang);
    return NextResponse.json(stories);
  } catch (err) {
    console.error("[api/home/stories] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao carregar stories" }, { status: 500 });
  }
}
