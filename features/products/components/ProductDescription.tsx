"use client";
/**
 * Component: ProductDescription — seção completa de descrição editorial, specs, lookbook e reviews.
 *
 * Monta especificações técnicas traduzidas com `TFunction<"products">` e renderiza subseções
 * alinhadas aos painéis Y2K da vitrine.
 *
 * Usado em: ProductPageContent e ProductMobileContent.
 */
import clsx from "clsx";
import type { TFunction } from "i18next";
import { Eye, Ruler, Shield, Weight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Product } from "@features/products/types/product.types";
import ProductEditorial from "./ProductEditorial";
import ProductLookbook, { type LookbookItem } from "./ProductLookbook";
import ProductReviews, { type ReviewItem } from "./ProductReviews";
import ProductSpecs, { type SpecItem } from "./ProductSpecs";

function buildLookbook(t: TFunction<"products">): LookbookItem[] {
  return [
    { id: 1, label: t("description.lookbook.items.urban") },
    { id: 2, label: t("description.lookbook.items.beach") },
    { id: 3, label: t("description.lookbook.items.night") },
    { id: 4, label: t("description.lookbook.items.studio") },
  ];
}

function buildSpecs(
  product: Product,
  t: TFunction<"products">,
): SpecItem[] {
  const width = product.dimensions?.split(" x ")[0] ?? "–";
  return [
    {
      icon: Ruler,
      labelKey: "description.specs.format",
      value: product.frameShape
        ? t(`attributes.frameShape.${product.frameShape}`)
        : "–",
    },
    {
      icon: Shield,
      labelKey: "description.specs.protection",
      value: product.uvProtection
        ? t("description.specs.uvProtected")
        : t("description.specs.uvNone"),
    },
    {
      icon: Zap,
      labelKey: "description.specs.lensMaterial",
      value: product.lensType
        ? t(`attributes.lensType.${product.lensType}`)
        : "–",
    },
    {
      icon: Eye,
      labelKey: "description.specs.frame",
      value: product.frameMaterial
        ? t(`attributes.frameMaterial.${product.frameMaterial}`)
        : "–",
    },
    {
      icon: Weight,
      labelKey: "description.specs.weight",
      value: product.weight ? `≈ ${product.weight} g` : "–",
    },
    {
      icon: Ruler,
      labelKey: "description.specs.totalWidth",
      value: width,
    },
  ];
}

interface ProductDescriptionProps {
  product: Product;
  reviews?: ReviewItem[];
  inModal?: boolean;
}

export default function ProductDescription({
  product,
  reviews = [],
  inModal = false,
}: ProductDescriptionProps) {
  const { t } = useTranslation("products");
  const specs = buildSpecs(product, t);
  const lookbook = buildLookbook(t);

  return (
    <section
      className={clsx(
        "mx-auto flex w-full flex-col gap-10 bg-transparent py-8 transition-colors md:gap-12",
        inModal ? "px-5 pb-8 lg:px-8" : "max-w-[96vw] px-4 pb-10 md:px-10 lg:px-14 lg:pb-12",
      )}
    >
      <div className="flex items-center gap-4">
        <div className="h-0.5 flex-1 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
        <span className="font-mono text-xs font-black tracking-[0.25em] text-brand-pink uppercase dark:text-brand-pink-light">
          ✦ {t("page.about")} ✦
        </span>
        <div className="h-0.5 flex-1 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
      </div>

      <ProductEditorial product={product} />
      <ProductSpecs specs={specs} />
      <ProductLookbook items={lookbook} />
      <ProductReviews reviews={reviews} />
    </section>
  );
}
