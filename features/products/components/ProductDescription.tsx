/**
 * Component: ProductDescription — seção completa de descrição editorial, specs, lookbook e reviews.
 *
 * Monta especificações técnicas traduzidas com `TFunction<"products">` e renderiza subseções.
 *
 * Usado em: ProductPageContent, ProductModalContent.
 */
"use client";
import type { TFunction } from "i18next";
import { Eye, Ruler, Shield, Weight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Product } from "@features/products/types/product.types";
import ProductEditorial from "./ProductEditorial";
import ProductLookbook, { type LookbookItem } from "./ProductLookbook";
import ProductReviews, { type ReviewItem } from "./ProductReviews";
import ProductSpecs, { type SpecItem } from "./ProductSpecs";

const LOOKBOOK: LookbookItem[] = [
  { id: 1, label: "Look 01 — Urbano" },
  { id: 2, label: "Look 02 — Praia" },
  { id: 3, label: "Look 03 — Night" },
  { id: 4, label: "Look 04 — Studio" },
];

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
}

export default function ProductDescription({ product, reviews = [] }: ProductDescriptionProps) {
  const { t } = useTranslation("products");
  const specs = buildSpecs(product, t);

  return (
    <section className="w-full md:max-w-[96vw] mx-auto px-4 pb-12 md:px-20 md:pb-24 flex flex-col gap-10 md:gap-20 bg-transparent py-10 transition-colors">
      <div className="flex items-center gap-4">
        <div className="flex-1 h-0.75 bg-brand-black dark:bg-brand-pink" />
        <span className="text-xs font-black uppercase tracking-[0.3em] text-brand-pink px-2">
          {product.name}
        </span>
        <div className="flex-1 h-0.75 bg-brand-black dark:bg-brand-pink" />
      </div>

      <ProductEditorial product={product} />
      <ProductSpecs specs={specs} />
      <ProductLookbook items={LOOKBOOK} />
      <ProductReviews reviews={reviews} />
    </section>
  );
}
