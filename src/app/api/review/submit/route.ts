/**
 * Endpoint `POST /api/review/submit` — registra avaliação de cliente via token pessoal.
 * Remove tags/caracteres de controle sem double-encoding de entidades HTML antes de gravar no Postgres.
 */
import { NextRequest, NextResponse } from "next/server";
import {
  REVIEW_MAX_COMMENT_LENGTH,
  reviewSubmitSchema,
} from "@features/reviews/schemas/review.schema";
import { getSupabaseServer } from "@shared/lib/supabase/server";

function cleanComment(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .trim()
    .slice(0, REVIEW_MAX_COMMENT_LENGTH);
}

export async function POST(request: NextRequest) {
  const rawBody = await request.json().catch(() => null);
  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = reviewSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }

  const { reviewId, token, rating, comment } = parsed.data;
  const cleaned = typeof comment === "string" ? cleanComment(comment) : "";
  const safeComment = cleaned.length > 0 ? cleaned : null;

  const supabase = getSupabaseServer();
  const { data: existing } = await supabase
    .from("product_reviews")
    .select("id, review_submitted_at, review_token_expires_at")
    .eq("id", reviewId)
    .eq("review_token", token)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Token inválido" }, { status: 404 });
  }
  if (existing.review_submitted_at) {
    return NextResponse.json({ error: "Avaliação já enviada" }, { status: 409 });
  }
  if (existing.review_token_expires_at && new Date(existing.review_token_expires_at) < new Date()) {
    return NextResponse.json({ error: "Token expirado" }, { status: 410 });
  }

  const { error } = await supabase
    .from("product_reviews")
    .update({
      rating,
      comment: safeComment,
      review_submitted_at: new Date().toISOString(),
    })
    .eq("id", reviewId)
    .eq("review_token", token)
    .is("review_submitted_at", null);

  if (error) {
    console.error("[review/submit] update error:", error.message);
    return NextResponse.json({ error: "Erro ao salvar avaliação" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
