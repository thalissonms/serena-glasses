/**
 * Endpoint `GET /api/categories` — retorna categorias ativas com suas subcategorias ordenadas.
 */
import { NextResponse } from "next/server";
import { getActiveCategoriesWithSubs } from "@features/categories/services/categoriesPublic.service";

export const revalidate = 300;

export async function GET() {
  try {
    const items = await getActiveCategoriesWithSubs();
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[api/categories] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao carregar categorias" }, { status: 500 });
  }
}
