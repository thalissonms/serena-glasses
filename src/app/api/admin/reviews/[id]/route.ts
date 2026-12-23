/**
 * Route: PATCH/DELETE /api/admin/reviews/[id] — modera ou exclui avaliações no admin.
 *
 * Valida UUID em ambos os verbos, exige review_submitted_at antes de aprovar
 * e recalcula média/contagem do produto afetado.
 *
 * Usado em: ReviewsListClient.
 */
import { NextResponse } from "next/server";
import { adminReviewPatchSchema } from "@features/reviews/schemas/review.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { logSystemError } from "@shared/lib/errorLog";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

async function recalcProductRating(productId: string): Promise<void> {
  const supabase = getSupabaseServer();
  const { data } = await supabase
    .from("product_reviews")
    .select("rating")
    .eq("product_id", productId)
    .eq("status", "approved");

  const rows = data ?? [];
  const count = rows.length;
  const avg = count > 0 ? rows.reduce((s, r) => s + r.rating, 0) / count : 0;

  await supabase
    .from("products")
    .update({
      rating_average: Math.round(avg * 10) / 10,
      rating_count: count,
    })
    .eq("id", productId);
}

export const PATCH = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de avaliação inválido" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = adminReviewPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status deve ser 'approved' ou 'rejected'" }, { status: 400 });
  }
  const { status } = parsed.data;

  const supabase = getSupabaseServer();
  const { data: review, error: fetchErr } = await supabase
    .from("product_reviews")
    .select("id, product_id, review_submitted_at")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) {
    await logSystemError({
      source: "PATCH /api/admin/reviews/[id] fetch",
      error: fetchErr,
      context: { reviewId: id },
      eventType: "system",
    });
    return NextResponse.json({ error: "Erro ao atualizar avaliação" }, { status: 500 });
  }
  if (!review) return NextResponse.json({ error: "Avaliação não encontrada" }, { status: 404 });

  if (status === "approved" && !review.review_submitted_at) {
    return NextResponse.json(
      { error: "Avaliação ainda não foi enviada pelo cliente" },
      { status: 409 },
    );
  }

  const { error } = await supabase
    .from("product_reviews")
    .update({
      status,
      ...(status === "approved" ? { verified: true } : {}),
    })
    .eq("id", id);

  if (error) {
    await logSystemError({
      source: "PATCH /api/admin/reviews/[id] update",
      error,
      context: { reviewId: id, status },
      eventType: "system",
    });
    return NextResponse.json({ error: "Erro ao atualizar avaliação" }, { status: 500 });
  }

  if (review.product_id) {
    await recalcProductRating(review.product_id);
  }

  return NextResponse.json({ ok: true });
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de avaliação inválido" }, { status: 400 });
  }
  const supabase = getSupabaseServer();

  const { data: review } = await supabase
    .from("product_reviews")
    .select("product_id, status")
    .eq("id", id)
    .maybeSingle();

  if (!review) {
    return NextResponse.json({ error: "Avaliação não encontrada" }, { status: 404 });
  }

  const { error } = await supabase.from("product_reviews").delete().eq("id", id);
  if (error) {
    await logSystemError({
      source: "DELETE /api/admin/reviews/[id]",
      error,
      context: { reviewId: id },
      eventType: "system",
    });
    return NextResponse.json({ error: "Erro ao excluir avaliação" }, { status: 500 });
  }

  if (review.product_id && review.status === "approved") {
    await recalcProductRating(review.product_id);
  }

  return NextResponse.json({ ok: true });
});
