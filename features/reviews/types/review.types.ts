/**
 * Types: review — contratos públicos e administrativos de avaliações de produtos.
 *
 * Rompe inversão service -> component centralizando ReviewItem fora de ProductReviews.
 *
 * Usado em: productReviewsPublic.service, reviewsList.service, ProductReviews, ReviewsOverlayList.
 */

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export function isReviewStatus(value: unknown): value is ReviewStatus {
  return typeof value === "string" && (REVIEW_STATUSES as readonly string[]).includes(value);
}

export interface ReviewItem {
  name: string;
  city: string;
  stars: number;
  text: string;
  date: string;
  verified: boolean;
}

export interface AdminReviewRow {
  id: string;
  product_id: string;
  order_id: string | null;
  author_name: string;
  author_email: string;
  city: string | null;
  rating: number | null;
  comment: string | null;
  status: ReviewStatus;
  review_submitted_at: string | null;
  created_at: string;
}
