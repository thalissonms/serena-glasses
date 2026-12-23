"use client";
/**
 * Component: ProductPageContent — layout desktop da página e modal de detalhes do produto.
 *
 * Exibe mídia 9:16, informações, seleção de cor, ações de compra e garantias no topo; quando
 * renderizado em modal, adia a montagem de ProductDescription para abrir em Frame 0.
 *
 * Usado em: src/app/(app)/products/[slug]/page.tsx e ProductModal.
 */
import { startTransition, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import type { Product } from "@features/products/types/product.types";
import ProductActions from "./ProductActions";
import ProductDelivery from "./ProductDelivery";
import ProductDescription from "./ProductDescription";
import ProductInfo from "./ProductInfo";
import ProductMediaViewer from "./ProductMediaViewer";
import type { ReviewItem } from "./ProductReviews";

interface ProductPageContentProps {
  product: Product;
  videoSrc?: string;
  reviews?: ReviewItem[];
  inModal?: boolean;
  selectedColor?: number;
  onColorChange?: (index: number) => void;
}

export default function ProductPageContent({
  product,
  videoSrc,
  reviews,
  inModal = false,
  selectedColor: controlledColor,
  onColorChange,
}: ProductPageContentProps) {
  const initialColor = useMemo(() => {
    const unique = product.variants.filter(
      (v, i, arr) => arr.findIndex((x) => x.color.slug === v.color.slug) === i,
    );
    const idx = unique.findIndex((v) => v.inStock);
    return idx >= 0 ? idx : 0;
  }, [product.variants]);

  const [internalColor, setInternalColor] = useState(initialColor);
  const [showDescription, setShowDescription] = useState(!inModal);

  const selectedColor = controlledColor ?? internalColor;
  const handleColorChange = onColorChange ?? setInternalColor;

  useEffect(() => {
    if (!inModal) return;
    let rafId = 0;
    let timerId = 0;
    rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        startTransition(() => setShowDescription(true));
      }, 160);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [inModal]);

  const fallbackImageUrl =
    product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url;

  return (
    <div
      className={clsx(
        "w-full text-brand-black transition-colors dark:text-brand-white",
        inModal ? "pb-8" : "min-h-screen pb-4",
      )}
    >
      <section
        className={clsx(
          "mx-auto grid w-full grid-cols-1 items-stretch gap-8 lg:gap-10",
          inModal
            ? "px-5 py-6 md:grid-cols-[20rem_1fr] lg:grid-cols-[22rem_1fr] lg:px-8 xl:grid-cols-[23.5rem_1fr]"
            : "max-w-[96vw] px-4 py-8 md:grid-cols-[23.5rem_1fr] md:px-10 lg:grid-cols-[25.5rem_1fr] lg:px-14 xl:grid-cols-[27rem_1fr]",
        )}
      >
        <ProductMediaViewer
          name={product.name}
          videoSrc={videoSrc}
          fallbackImageUrl={fallbackImageUrl}
          images={product.images}
        />

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-6">
          <ProductInfo
            product={product}
            selectedColor={selectedColor}
            onColorChange={handleColorChange}
            className={inModal ? "flex-1" : undefined}
          />
          {!inModal && (
            <ProductActions
              product={product}
              selectedColorIndex={selectedColor}
            />
          )}
          <ProductDelivery />
        </div>
      </section>

      {showDescription ? (
        <ProductDescription product={product} reviews={reviews} inModal={inModal} />
      ) : (
        <div className="h-48 w-full" aria-hidden="true" />
      )}
    </div>
  );
}
