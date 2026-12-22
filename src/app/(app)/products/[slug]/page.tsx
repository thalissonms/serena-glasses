/**
 * Página: ProductPage — página independente de detalhe do produto (desktop e mobile).
 *
 * Server Component que gera metadata SEO, busca produto e avaliações aprovadas e delega
 * a visualização ao ResponsiveView.
 *
 * Usado em: rota /products/[slug].
 */
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductModalContent from "@features/products/components/mobile/ProductModalContent";
import ProductPageContent from "@features/products/components/ProductPageContent";
import { getProductBySlug } from "@features/products/services/productService";
import { getPublicProductReviews } from "@features/reviews/services/productReviewsPublic.service";
import { ResponsiveView } from "@shared/components/ResponsiveView";
import i18n from "@i18n/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: i18n.t("products:meta.notFoundTitle") };

  const primaryImage = product.images.find((i) => i.isPrimary)?.url ?? product.images[0]?.url;
  const description = product.description?.slice(0, 155) || `${product.name} — Serena Glasses`;

  return {
    title: `${product.name} | Serena Glasses`,
    description,
    openGraph: primaryImage ? { title: product.name, description, images: [primaryImage] } : undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const reviews = await getPublicProductReviews(product.id, 9);

  return (
    <ResponsiveView
      desktop={
        <div className="bg-grid bg-brand-light-surface-0 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white">
          <ProductPageContent product={product} videoSrc={product.videoUrl} reviews={reviews} />
        </div>
      }
      mobile={<ProductModalContent product={product} reviews={reviews} />}
    />
  );
}
