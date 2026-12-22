"use client";
/**
 * Card de produto Y2K desktop com seleção de variante de cor, wishlist e ações rápidas.
 */

import clsx from "clsx";
import { useMemo, useState } from "react";
import { m } from "framer-motion";
import { SparklesIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { useAddToCart } from "@features/cart/hooks/useAddToCart";
import { useProductModal } from "@features/products/store/productModal.store";
import type { ProductCardProps } from "@features/products/types/product.types";
import { getPrimaryTag } from "@features/products/utils/getPrimaryTag";
import {
  type IndexedVariant,
  ProductCardHeader,
  ProductCardMedia,
} from "./ProductCardParts";
import {
  ProductCardActions,
  ProductCardPriceAndSwatches,
} from "./ProductCardFooter";

export type { ProductCardProps };

export default function ProductCardY2K({ product, index }: ProductCardProps) {
  const { i18n } = useTranslation("products");

  const indexedColors = useMemo<IndexedVariant[]>(
    () =>
      product.variants
        .filter((v, i, arr) => arr.findIndex((x) => x.color.slug === v.color.slug) === i)
        .map((v, uniqueIndex) => ({ ...v, uniqueIndex })),
    [product.variants],
  );

  const initialColor = useMemo(() => {
    const idx = indexedColors.findIndex((v) => v.inStock);
    return idx >= 0 ? idx : 0;
  }, [indexedColors]);

  const [selectedColorIndex, setSelectedColorIndex] = useState(initialColor);
  const { inStock, added, addToCart, addToCartSilent } = useAddToCart(product, selectedColorIndex);
  const openModal = useProductModal((state) => state.openModal);

  return (
    <m.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.45,
        delay: Math.min((index || 0) * 0.05, 0.3),
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className={clsx(
        "relative flex h-full w-full max-w-100 flex-col rounded-lg border-4 border-brand-black/75 bg-brand-light-surface-2 pb-4",
        "shadow-[4px_4px_0px] shadow-brand-purple sm:shadow-[5px_5px_0px] lg:shadow-[6px_6px_0px]",
        "dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90",
        !product.inStock && "cursor-not-allowed opacity-75",
      )}
    >
      <ProductCardHeader product={product} />
      <ProductCardMedia product={product} />

      <div className="z-10 -mt-8 w-full sm:-mt-10 md:-mt-12 lg:-mt-15.75">
        <div className="w-full px-3">
          <div className="grid *:[grid-area:1/1]">
            <h2 className="font-family-shrikhand text-[26px] leading-6.5 tracking-wider text-brand-pink text-shadow-[2.5px_2.5px_0px] text-shadow-brand-dark-surface-1 sm:text-[28px] sm:leading-[28px] md:text-[34px] md:leading-[34px] lg:text-[40px] lg:leading-9.5 dark:text-white">
              {product.name}
            </h2>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[26px] leading-6.5 tracking-wider text-brand-pink-light sm:text-[28px] sm:leading-[28px] md:text-[34px] md:leading-[34px] lg:text-[40px] lg:leading-9.5 dark:text-brand-pink/25"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[26px] leading-6.5 tracking-wider text-transparent [-webkit-text-stroke:3px_rgba(45,45,45,0.25)] [text-stroke:3px_rgba(45,45,45,0.25)] sm:text-[28px] sm:leading-[28px] md:text-[34px] md:leading-[34px] lg:text-[40px] lg:leading-9.5"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[26px] leading-6.5 tracking-wider text-transparent [-webkit-text-stroke:1.5px_rgba(255,0,182,1)] [text-stroke:1.5px_rgba(255,0,182,1)] sm:text-[28px] sm:leading-[28px] md:text-[34px] md:leading-[34px] lg:text-[40px] lg:leading-9.5 dark:[-webkit-text-stroke:1.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]"
            >
              {product.name}
            </span>
          </div>
        </div>

        <div className="flex h-5.5 w-full justify-between px-3">
          <div className="flex">
            <span className="mt-1.5" aria-hidden="true">
              <SparklesIcon className="h-4 w-4 text-brand-pink dark:text-brand-pink-light" />
            </span>
            <span className="ml-1 font-mono text-xl font-black tracking-wider text-brand-purple text-shadow-[1px_1px_0px] text-shadow-black/75 dark:text-brand-blue/80">
              {getPrimaryTag(product, i18n.language).toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="mt-2 mb-4 min-h-10 w-full px-4 sm:mt-3 sm:mb-5 lg:mt-5 lg:mb-8">
          <p className="font-family-poppins leading-4.5 font-semibold text-brand-black/55 italic dark:text-brand-white/75">
            {product.shortDescription}
          </p>
        </div>

        <ProductCardPriceAndSwatches
          product={product}
          colors={indexedColors}
          selectedColorIndex={selectedColorIndex}
          onSelectColor={setSelectedColorIndex}
        />

        <ProductCardActions
          productName={product.name}
          inStock={inStock}
          added={added}
          onOpenModal={() => openModal(product)}
          onAddToCart={addToCart}
          onBuyNow={addToCartSilent}
        />
      </div>
    </m.div>
  );
}
