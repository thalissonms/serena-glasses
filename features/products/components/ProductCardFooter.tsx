"use client";
/**
 * Subcomponentes de preço, seleção de cor e botões de ação do card Y2K desktop.
 */

import clsx from "clsx";
import { Check, InfoIcon, ShoppingCart } from "lucide-react";
import { CreditCardIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { formatInstallment, formatPrice } from "@features/products/utils/formatPrice";
import type { Product } from "@features/products/types/product.types";
import { ProductBadgeY2K } from "./ProductBadge";
import type { IndexedVariant } from "./ProductCardParts";

export function ProductCardPriceAndSwatches({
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
    <div className="mt-auto flex items-center justify-between px-4 font-family-jocham">
      <div className="h-full min-w-1">
        {product.inStock ? (
          <>
            <span className="text-sm text-brand-black/75 dark:text-brand-white">{t("card.colorsAvailable")}</span>
            <div className="grid grid-cols-5 gap-1 rounded-sm p-0.5 dark:bg-brand-white/5">
              {colors
                .filter((variant) => variant.inStock)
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
                      "h-4 w-4 cursor-pointer rounded-md border-2",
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
          <ProductBadgeY2K variant="soldOut">{t("card.soldOut")}</ProductBadgeY2K>
        )}
      </div>

      <div className="flex flex-col items-end">
        {product.compareAtPrice && (
          <span className="decoration-1.5 -mb-3 text-xs text-brand-black/80 line-through decoration-brand-danger/90 dark:text-brand-white/75">
            {formatPrice(product.compareAtPrice)}
          </span>
        )}
        <div className="items-star flex">
          <span className="lg:text-md mt-1 text-sm text-brand-pink sm:text-sm lg:mt-2 dark:text-brand-pink-light">
            R$
          </span>
          <div className="relative">
            <span className="block text-[26px] text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink sm:text-[28px] md:text-[32px] lg:text-[36px]">
              {formattedPrice}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 text-[26px] text-transparent [-webkit-text-stroke:1.5px_rgba(0,0,0,0.4)] [text-stroke:1.5px_rgba(0,0,0,0.4)] sm:text-[28px] md:text-[32px] lg:text-[36px]"
            >
              {formattedPrice}
            </span>
          </div>
        </div>
        {installment && (
          <div className="-mt-1 flex items-center justify-center gap-1">
            <CreditCardIcon className="-mt-0.5 h-4 w-4 text-brand-pink dark:text-brand-pink-light" />
            <span className="text-brand-dark-surface-2 dark:text-brand-white/90">{installment}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductCardActions({
  productName,
  inStock,
  added,
  onOpenModal,
  onAddToCart,
  onBuyNow,
}: {
  productName: string;
  inStock: boolean;
  added: boolean;
  onOpenModal: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}) {
  const { t } = useTranslation("products");

  return (
    <div className="mt-3 flex w-full gap-2 px-2">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onOpenModal();
        }}
        disabled={!inStock}
        aria-label={productName}
        className={clsx(
          "group relative isolate mt-2 flex w-16 items-center justify-center rounded-md border-[2.5px] border-brand-black py-2 dark:border-brand-black/25 dark:hover:border-brand-purple/90",
          "cursor-pointer transition-all duration-300 bg-brand-pink/90 dark:bg-brand-white/90 hover:bg-brand-pink",
        )}
      >
        <InfoIcon className="-ml-0.5 h-5 w-5 stroke-3 group-hover:text-brand-light-surface-0 dark:text-brand-black/90 group-hover:dark:text-brand-purple/90" />
        <div className="absolute top-0 left-0 -z-1 h-[75%] w-[96%] rounded-t-md rounded-br-xl bg-brand-white/30 transition-all duration-300" />
        <div className="absolute top-0 left-0 -z-1 h-full w-full rounded-md border-2 border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40" />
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
          "group relative isolate mt-2 flex w-16 items-center justify-center rounded-md border-[2.5px] border-brand-black py-2 dark:border-brand-black/25 dark:hover:border-brand-purple/90",
          inStock ? "cursor-pointer transition-all duration-300" : "cursor-not-allowed opacity-50",
          added ? "bg-brand-success" : "bg-brand-pink/90 dark:bg-brand-white/90",
          inStock && !added && "hover:bg-brand-pink",
        )}
      >
        {added ? (
          <>
            <Check className="-ml-0.5 h-5 w-5 stroke-3 text-brand-black/90 dark:text-brand-white/90" />
            <Check className="absolute -ml-0.5 h-5 w-5 stroke-3 text-brand-white/5 blur-[2px] transition-all duration-300 dark:text-brand-white/90" aria-hidden="true" />
          </>
        ) : (
          <>
            <ShoppingCart className="-ml-0.5 h-5 w-5 stroke-3 group-hover:text-brand-light-surface-0 dark:text-brand-black/90 group-hover:dark:text-brand-purple/90" />
            <ShoppingCart className="absolute -ml-0.5 h-5 w-5 stroke-3 text-transparent blur-[2px] transition-all duration-300 group-hover:text-brand-pink-light/75" aria-hidden="true" />
          </>
        )}
        <div className="absolute top-0 left-0 -z-1 h-[75%] w-[96%] rounded-t-md rounded-br-xl bg-brand-white/30 transition-all duration-300" />
        <div className="absolute top-0 left-0 -z-1 h-full w-full rounded-md border-2 border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onBuyNow();
        }}
        disabled={!inStock}
        className={clsx(
          "group relative isolate mt-2 w-full rounded-md border-3 border-brand-pink/90 bg-brand-black/90 py-2",
          "dark:border-brand-black/50 dark:bg-brand-pink-light/90 dark:hover:border-brand-purple",
          inStock ? "cursor-pointer transition-all duration-300 hover:bg-brand-black" : "cursor-not-allowed opacity-50",
        )}
      >
        <div className="relative flex h-full w-full items-center justify-center">
          <p className="font-mono font-extrabold tracking-widest text-brand-white/90 uppercase transition-all duration-300 group-hover:text-brand-pink dark:text-brand-black/90 dark:group-hover:dark:text-brand-purple/90">
            {t("page.buyNow")}
          </p>
          <span
            aria-hidden="true"
            className="absolute font-mono font-extrabold tracking-widest text-transparent uppercase blur-[2px] transition-all duration-300 group-hover:text-brand-pink/75 dark:group-hover:dark:text-brand-pink-light/50"
          >
            {t("page.buyNow")}
          </span>
        </div>
        <div className="absolute top-0 left-0 -z-1 h-[75%] w-[96%] rounded-t-md rounded-br-xl bg-brand-white/15" />
        <div className="absolute top-0 left-0 -z-1 h-full w-full rounded-sm border-2 border-t-brand-white/10 border-r-brand-white/25 border-b-brand-white/10 border-l-brand-white/25" />
      </button>
    </div>
  );
}
