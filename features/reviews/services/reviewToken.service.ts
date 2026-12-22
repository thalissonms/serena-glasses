/**
 * Service: reviewToken — busca avaliação pendente ou enviada por review_token.
 *
 * Server-only. Bypassa RLS via `getSupabaseServer()` para renderizar `/avaliar/[token]`.
 *
 * Usado em: src/app/avaliar/[token]/page.tsx.
 */
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getReviewByToken(token: string) {
  const supabase = getSupabaseServer();

  const { data } = await supabase
    .from("product_reviews")
    .select(
      "id, author_name, city, purchased_at, review_submitted_at, review_token_expires_at, products(name, product_images(url, position))",
    )
    .eq("review_token", token)
    .maybeSingle();

  return data;
}
