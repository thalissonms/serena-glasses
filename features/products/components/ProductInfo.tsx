"use client";
/**
 * Component: ProductInfo — painel desktop com título Y2K em camadas, preço e cores.
 *
 * Replica a moldura Y2KPanel/Y2KPanelHeader de ProductCardY2K, combinando badges,
 * WishlistButtonY2K, preço em Jocham e seletor de variantes de cor.
 *
 * Usado em: ProductPageContent (página independente e modal rápido).
 */
import { CreditCardIcon, SparklesIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { formatInstallment } from "@features/products/utils/formatPrice";
import { getPrimaryTag } from "@features/products/utils/getPrimaryTag";
import { WishlistButtonY2K } from "@features/wishlist/components/WishlistButtonY2K";
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import type { ProductInfoProps } from "../types/product.types";
import ProductColorSelect from "./ProductColorSelect";
import { ProductStatusBadges, hasProductStatusBadges } from "./ProductStatusBadges";

export default function ProductInfo({
  product,
  selectedColor,
  onColorChange,
}: ProductInfoProps) {
  const { i18n } = useTranslation("products");
  const primaryTag = getPrimaryTag(product, i18n.language);
  const installment = formatInstallment(product.price, product.maxInstallments);
  const hasBadges = hasProductStatusBadges(product);

  return (
    <Y2KPanel>
      <Y2KPanelHeader
        left={
          <div className="flex min-w-0 items-center gap-2">
            {hasBadges ? (
              <ProductStatusBadges product={product} size="mobile" />
            ) : (
              <>
                <Sublogo className="h-7 w-7 shrink-0 text-brand-black/80" />
                <span className={`truncate ${Y2K_PANEL_TITLE_CLASS}`}>{primaryTag}</span>
              </>
            )}
          </div>
        }
        right={<WishlistButtonY2K productId={product.id} tooltip />}
      />

      <div className="flex flex-col gap-4 px-6 pt-3 pb-6">
        <div className="flex flex-col gap-1.5">
          <div className="grid *:[grid-area:1/1]">
            <h1 className="font-family-shrikhand text-4xl leading-none tracking-wider text-brand-pink text-shadow-[2.5px_2.5px_0px] text-shadow-brand-dark-surface-1 lg:text-5xl dark:text-brand-white">
              {product.name}
            </h1>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-4xl leading-none tracking-wider text-brand-pink-light lg:text-5xl dark:text-brand-pink/25"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-4xl leading-none tracking-wider text-transparent [-webkit-text-stroke:3px_rgba(45,45,45,0.25)] [text-stroke:3px_rgba(45,45,45,0.25)] lg:text-5xl"
            >
              {product.name}
            </span>
            <span
              aria-hidden="true"
              className="font-family-shrikhand text-4xl leading-none tracking-wider text-transparent [-webkit-text-stroke:1.5px_rgba(255,0,182,1)] [text-stroke:1.5px_rgba(255,0,182,1)] lg:text-5xl dark:[-webkit-text-stroke:1.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]"
            >
              {product.name}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <SparklesIcon className="h-4 w-4 text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
            <span className="font-mono text-base font-black tracking-wider text-brand-purple uppercase text-shadow-[1px_1px_0px] text-shadow-black/50 dark:text-brand-blue/80">
              {primaryTag}
            </span>
          </div>

          {product.shortDescription && (
            <p className="mt-1 font-family-poppins text-sm leading-relaxed font-semibold text-brand-black/65 italic dark:text-brand-white/75">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1 border-y-2 border-dashed border-brand-pink/30 py-4 dark:border-brand-pink/25">
          <div className="flex flex-wrap items-end gap-3">
            <Y2KPrice
              cents={product.price}
              compareAtCents={product.compareAtPrice}
              size="lg"
              className="items-start!"
            />
          </div>
          {installment && (
            <div className="mt-1 flex items-center gap-1.5">
              <CreditCardIcon className="h-4 w-4 text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
              <span className="font-poppins text-xs font-bold text-brand-dark-surface-2 dark:text-brand-white/85">
                {installment}
              </span>
            </div>
          )}
        </div>

        <ProductColorSelect
          product={product}
          selectedColor={selectedColor}
          onColorChange={onColorChange}
        />
      </div>
    </Y2KPanel>
  );
}
