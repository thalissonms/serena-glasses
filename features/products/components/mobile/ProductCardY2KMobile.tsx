"use client";
/**
 * Card de produto Y2K mobile com seleção de cor alinhada a variantes e compra rápida.
 */

import clsx from "clsx";
import { useMemo, useState } from "react";
import { SparklesIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { useAddToCart } from "@features/cart/hooks/useAddToCart";
import type { ProductCardProps } from "@features/products/types/product.types";
import { getPrimaryTag } from "@features/products/utils/getPrimaryTag";
import type { IndexedVariant } from "../ProductCardParts";
import {
  ProductCardMobileHeader,
  ProductCardMobileMedia,
} from "./ProductCardMobileParts";
import {
  ProductCardMobileActions,
  ProductCardMobilePriceAndSwatches,
} from "./ProductCardMobileFooter";

export type ProductCardMobileProps = ProductCardProps;

export function ProductCardY2KMobile({ product }: ProductCardMobileProps) {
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
  const { inStock, added, addToCart, buyNow } = useAddToCart(product, selectedColorIndex);

  return (
    <div
      className={clsx(
        "relative flex h-full w-full flex-col rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2 pb-3",
        "shadow-[3px_3px_0px] shadow-brand-purple",
        "dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90",
        !product.inStock && "opacity-85",
      )}
    >
      <ProductCardMobileHeader product={product} />
      <ProductCardMobileMedia product={product} />

      <div className="z-10 -mt-7.5 w-full">
        <div className="w-full px-2">
          <div className="grid *:[grid-area:1/1]">
            <h2 className="font-family-shrikhand text-[18px] leading-5 tracking-wide text-brand-pink text-shadow-[1.5px_1.5px_0px] text-shadow-brand-dark-surface-1 dark:text-white">
              {product.name}
            </h2>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[18px] leading-5 tracking-wide text-brand-pink-light dark:text-brand-pink/25"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[18px] leading-5 tracking-wide text-transparent [-webkit-text-stroke:2px_rgba(45,45,45,0.25)] [text-stroke:2px_rgba(45,45,45,0.25)]"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-[18px] leading-5 tracking-wide text-transparent [-webkit-text-stroke:1px_rgba(255,0,182,1)] [text-stroke:1px_rgba(255,0,182,1)] dark:[-webkit-text-stroke:1px_rgba(155,0,255,0.75)] dark:[text-stroke:1px_rgba(155,0,255,0.75)]"
            >
              {product.name}
            </span>
          </div>
        </div>
        <div className="flex w-full justify-between px-2 mt-0.5">
          <div className="flex items-center">
            <span aria-hidden="true">
              <SparklesIcon className="h-3 w-3 text-brand-pink dark:text-brand-pink-light" />
            </span>
            <span className="ml-1 font-mono text-xs font-black tracking-wider text-brand-purple text-shadow-[1px_1px_0px] text-shadow-black/75 dark:text-brand-blue/80">
              {getPrimaryTag(product, i18n.language).toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="mt-1.5 mb-3 min-h-8 w-full px-2.5">
          <p className="font-family-poppins text-xs leading-tight font-medium text-brand-black/60 italic dark:text-brand-white/75 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <ProductCardMobilePriceAndSwatches
          product={product}
          colors={indexedColors}
          selectedColorIndex={selectedColorIndex}
          onSelectColor={setSelectedColorIndex}
        />

        <ProductCardMobileActions
          inStock={inStock}
          added={added}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
        />
      </div>
    </div>
  );
}
