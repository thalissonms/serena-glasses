import { notFound } from "next/navigation";
import ProductModalContent from "@features/products/components/mobile/ProductModalContent";
import { getProductBySlug } from "@features/products/services/productService";
import { getPublicProductReviews } from "@features/reviews/services/productReviewsPublic.service";

export default async function ProductModal({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const reviews = await getPublicProductReviews(product.id, 9);

  return <ProductModalContent product={product} reviews={reviews} />;
}
