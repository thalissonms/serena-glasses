/**
 * Service: getAdminReviewsList — carrega avaliações para moderação no painel admin.
 */
import type { ReviewRow } from "@features/admin/components/reviews/ReviewsListClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getAdminReviewsList(): Promise<ReviewRow[]> {
  const { data: rawReviews } = await getSupabaseServer()
    .from("product_reviews")
    .select(
      "id, product_id, author_name, rating, comment, status, verified, created_at, city, purchased_at, products(name, product_images(url, position))",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  return (rawReviews ?? []).map((r) => {
    const prodRaw = r.products as
      | { name: string; product_images: { url: string; position: number | null }[] }
      | { name: string; product_images: { url: string; position: number | null }[] }[]
      | null;
    const product = Array.isArray(prodRaw) ? prodRaw[0] : prodRaw;
    const images = product?.product_images ?? [];
    const thumb =
      [...images].sort((a, b) => (a.position ?? 99) - (b.position ?? 99))[0]?.url ?? null;

    return {
      id: r.id,
      product_id: r.product_id,
      product_name: product?.name ?? "Produto removido",
      product_thumb: thumb,
      author_name: r.author_name,
      rating: r.rating,
      comment: r.comment ?? null,
      status: r.status ?? "pending",
      verified: r.verified ?? null,
      created_at: r.created_at ?? null,
      city: (r as { city?: string | null }).city ?? null,
      purchased_at: (r as { purchased_at?: string | null }).purchased_at ?? null,
    };
  });
}
