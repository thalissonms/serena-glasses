"use client";
/**
 * Subcomponentes de preço, seleção de cor e botões rápidos do card Y2K mobile.
 */

import clsx from "clsx";
import { Check, ShoppingCart } from "lucide-react";
import { CreditCardIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { formatInstallment, formatPrice } from "@features/products/utils/formatPrice";
import type { Product } from "@features/products/types/product.types";
import { ProductBadgeY2K } from "../ProductBadge";
import type { IndexedVariant } from "../ProductCardParts";

export function ProductCardMobilePriceAndSwatches({
  product,
  colors,
  selectedColorIndex,
  onSelectColor,
}: {
  product: Product;
  colors: IndexedVariant[];
  selectedColorIndex: number;
  onSelectColor: (index: number) => void;
}) {
  const { t } = useTranslation("products");
  const formattedPrice = formatPrice(product.price).replace("R$\u00a0", "");
  const installment = formatInstallment(product.price, product.maxInstallments);

  return (
    <div className="mt-auto flex flex-row-reverse justify-between gap-2 px-2.5 font-family-jocham">
      <div className="flex flex-col items-end w-full">
        {product.compareAtPrice && (
          <span className="decoration-1 -mb-1 text-[11px] text-brand-black/80 line-through decoration-brand-danger/90 dark:text-brand-white/75">
            {formatPrice(product.compareAtPrice)}
          </span>
        )}
        <div className="items-start flex">
          <span className="mt-0.5 text-[11px] text-brand-pink dark:text-brand-pink-light font-sans font-bold">R$</span>
          <div className="relative ml-0.5">
            <span className="block text-[22px] leading-none text-brand-yellow text-shadow-[1.5px_1.5px_0px] text-shadow-brand-pink">
              {formattedPrice}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 text-[22px] leading-none text-transparent [-webkit-text-stroke:1px_rgba(0,0,0,0.4)] [text-stroke:1px_rgba(0,0,0,0.4)]"
            >
              {formattedPrice}
            </span>
          </div>
        </div>
        {installment && (
          <div className="flex items-center justify-start gap-0.5">
            <CreditCardIcon className="h-3 w-3 text-brand-pink dark:text-brand-pink-light" />
            <span className="text-[10px] font-sans font-semibold text-brand-dark-surface-2 dark:text-brand-white/90">
              {installment}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-start w-full">
        {product.inStock ? (
          <>
            <span className="text-[11px] leading-none mb-1 text-brand-black/75 dark:text-brand-white">
              {t("card.colorsShort")}
            </span>
            <div className="flex flex-wrap gap-1 rounded-sm p-0.5 dark:bg-brand-white/5">
              {colors
                .filter((variant) => variant.inStock)
                .slice(0, 8)
                .map((variant) => (
                  <button
                    key={variant.color.slug}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectColor(variant.uniqueIndex);
                    }}
                    aria-label={variant.color.name}
                    aria-pressed={selectedColorIndex === variant.uniqueIndex}
                    className={clsx(
                      "h-4 w-4 cursor-pointer rounded-sm border-[1.5px]",
                      selectedColorIndex === variant.uniqueIndex
                        ? "border-brand-black/75 shadow-sm shadow-brand-black/25"
                        : "border-transparent",
                    )}
                    style={{ backgroundColor: variant.color.hex }}
                  />
                ))}
            </div>
          </>
        ) : (
          <div className="origin-left">
            <ProductBadgeY2K variant="soldOut" size="mobile">
              {t("card.soldOut")}
            </ProductBadgeY2K>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductCardMobileActions({
  inStock,
  added,
  onAddToCart,
  onBuyNow,
}: {
  inStock: boolean;
  added: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}) {
  const { t } = useTranslation("products");

  return (
    <div className="mt-3 flex flex-col w-full gap-1.5 px-2">
      <div className="grid grid-cols-[auto_2.5rem] gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onBuyNow();
          }}
          disabled={!inStock}
          className={clsx(
            "group relative isolate w-full rounded-md border-2 border-brand-pink/90 bg-brand-black/90 py-1.5",
            "dark:border-brand-black/50 dark:bg-brand-pink-light/90 dark:active:border-brand-purple",
            inStock ? "transition-all duration-300 active:bg-brand-black cursor-pointer" : "opacity-50",
          )}
        >
          <div className="relative flex h-full w-full items-center justify-center">
            <p className="font-mono text-[11px] font-extrabold tracking-wider text-brand-white/90 uppercase transition-all duration-300 group-active:text-brand-pink dark:text-brand-black/90 dark:group-active:dark:text-brand-purple/90">
              {t("page.buyNow")}
            </p>
          </div>
          <div className="absolute top-0 left-0 -z-1 h-[75%] w-[96%] rounded-t-sm rounded-br-lg bg-brand-white/15" />
          <div className="absolute top-0 left-0 -z-1 h-full w-full rounded-sm border border-t-brand-white/10 border-r-brand-white/25 border-b-brand-white/10 border-l-brand-white/25" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onAddToCart();
          }}
          disabled={!inStock}
          aria-label={t("page.addToCart")}
          className={clsx(
            "group relative isolate flex flex-1 items-center justify-center rounded-md border-2 border-brand-black py-1.5 dark:border-brand-black/25 dark:active:border-brand-purple/90",
            inStock ? "transition-all duration-300 cursor-pointer" : "opacity-50",
            added ? "bg-brand-success" : "bg-brand-pink/90 dark:bg-brand-white/90",
            inStock && !added && "active:bg-brand-pink",
          )}
        >
          {added ? (
            <Check className="h-4 w-4 stroke-[2.5px] text-brand-black/90 dark:text-brand-white/90" />
          ) : (
            <ShoppingCart className="h-4 w-4 stroke-[2.5px] group-active:text-brand-light-surface-0 dark:text-brand-black/90 group-active:dark:text-brand-purple/90" />
          )}
          <div className="absolute top-0 left-0 -z-1 h-[75%] w-[94%] rounded-t-sm rounded-br-lg bg-brand-white/30 transition-all duration-300" />
          <div className="absolute top-0 left-0 -z-1 h-full w-full rounded-sm border border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40" />
        </button>
      </div>
    </div>
  );
}
