/**
 * Route: GET /api/search — busca pública no catálogo por texto e/ou facetas.
 *
 * Valida parâmetros via searchApiQuerySchema preservando mensagens query_too_long/query_too_short.
 *
 * Usado em: NavSearch, SearchMobileParts, useSearch.
 */
import { NextRequest, NextResponse } from "next/server";
import { searchApiQuerySchema } from "@features/search/schemas/search.schema";
import { searchProducts } from "@features/search/services/searchProducts.service";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const parsed = searchApiQuerySchema.safeParse({
    q: searchParams.get("q") ?? "",
    subcategory: searchParams.get("subcategory") ?? undefined,
    shape: searchParams.get("shape") ?? undefined,
    color: searchParams.get("color") ?? undefined,
  });

  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message;
    const errorKey =
      code === "query_too_long" || code === "query_too_short" ? code : "query_too_short";
    return NextResponse.json({ error: errorKey }, { status: 400 });
  }

  try {
    const results = await searchProducts({
      q: parsed.data.q,
      subcategory: parsed.data.subcategory ?? null,
      shape: parsed.data.shape ?? null,
      color: parsed.data.color ?? null,
    });
    return NextResponse.json(results);
  } catch (err) {
    console.error("[api/search] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao buscar produtos" }, { status: 500 });
  }
}
