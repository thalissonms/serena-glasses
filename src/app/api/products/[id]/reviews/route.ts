/**
 * Route: GET /api/products/[id]/reviews — retorna avaliações públicas aprovadas de um produto.
 *
 * Valida o identificador via dbIdSchema compartilhado.
 *
 * Usado em: ProductReviewsOverlay / carregamento lazy de avaliações.
 */
import { NextResponse } from "next/server";
import { getPublicProductReviews } from "@features/reviews/services/productReviewsPublic.service";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const reviews = await getPublicProductReviews(id, 20);
  return NextResponse.json({ reviews });
}
