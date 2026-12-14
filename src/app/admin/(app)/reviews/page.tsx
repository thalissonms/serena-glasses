/**
 * Page: /admin/reviews — moderação de avaliações de clientes.
 */
import { ReviewsListClient } from "@features/admin/components/reviews/ReviewsListClient";
import { getAdminReviewsList } from "@features/admin/services/reviewsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2ReviewsPage() {
  await requireAdmin("/admin/login");
  const reviews = await getAdminReviewsList();
  return <ReviewsListClient reviews={reviews} />;
}
