/**
 * Service: productReviewsPublic — leitura de avaliações aprovadas para exibição na vitrine.
 *
 * Usa contrato ReviewItem de @features/reviews/types/review.types.
 *
 * Usado em: products/[slug]/page.tsx, @modal/(.)products/[slug]/page.tsx.
 */
import type { ReviewItem } from "@features/reviews/types/review.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getPublicProductReviews(
  productId: string,
  limit = 12,
): Promise<ReviewItem[]> {
  const { data, error } = await getSupabaseServer()
    .from("product_reviews")
    .select("author_name, rating, comment, city, purchased_at, created_at")
    .eq("product_id", productId)
    .eq("status", "approved")
    .not("review_submitted_at", "is", null)
    .order("purchased_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  return data.map((r) => ({
    name: r.author_name,
    city: r.city ?? "",
    stars: r.rating,
    text: r.comment ?? "",
    date: new Date(r.purchased_at ?? r.created_at ?? Date.now()).toLocaleDateString("pt-BR", {
      month: "short",
      year: "numeric",
    }),
    verified: true,
  }));
}
