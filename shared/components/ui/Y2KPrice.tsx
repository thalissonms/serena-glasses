/**
 * Component: Y2KPrice — preço exibido em fonte Jocham amarela com sombra rosa e contorno.
 *
 * Replica o bloco de preço de ProductCardPriceAndSwatches com suporte a valor comparativo
 * riscado, prefixo opcional e três escalas tipográficas para desktop e mobile.
 *
 * Usado em: CartPageContent, OrderSummarySidebar, OrderTrackResult, Wishlist e Checkout.
 */
import clsx from "clsx";
import { formatPrice } from "@features/products/utils/formatPrice";

type PriceSize = "sm" | "md" | "lg";

interface Y2KPriceProps {
  cents: number;
  compareAtCents?: number | null;
  prefix?: string;
  size?: PriceSize;
  className?: string;
}

const VALUE_SIZE: Record<PriceSize, string> = {
  sm: "text-xl",
  md: "text-2xl sm:text-[28px]",
  lg: "text-3xl sm:text-[36px]",
};

const PREFIX_SIZE: Record<PriceSize, string> = {
  sm: "mt-0.5 text-[11px]",
  md: "mt-1 text-xs sm:text-sm",
  lg: "mt-1.5 text-sm sm:text-base",
};

const STROKE_STYLE: Record<PriceSize, string> = {
  sm: "[-webkit-text-stroke:1px_rgba(0,0,0,0.4)] [text-stroke:1px_rgba(0,0,0,0.4)]",
  md: "[-webkit-text-stroke:1.25px_rgba(0,0,0,0.4)] [text-stroke:1.25px_rgba(0,0,0,0.4)]",
  lg: "[-webkit-text-stroke:1.5px_rgba(0,0,0,0.4)] [text-stroke:1.5px_rgba(0,0,0,0.4)]",
};

export function Y2KPrice({
  cents,
  compareAtCents,
  prefix,
  size = "md",
  className,
}: Y2KPriceProps) {
  const formatted = formatPrice(Math.abs(cents)).replace("R$\u00a0", "");
  const fullLabel = `${prefix ?? ""}${formatPrice(Math.abs(cents))}`;

  return (
    <div className={clsx("inline-flex flex-col items-end font-family-jocham leading-none", className)}>
      {compareAtCents != null && compareAtCents > 0 && (
        <span className="mb-0.5 text-xs text-brand-black/80 line-through decoration-brand-danger/90 dark:text-brand-white/75">
          {formatPrice(compareAtCents)}
        </span>
      )}
      <span className="sr-only">{fullLabel}</span>
      <div className="flex items-start gap-0.5" aria-hidden="true">
        <span className={clsx("text-brand-pink dark:text-brand-pink-light", PREFIX_SIZE[size])}>
          {prefix ? `${prefix}R$` : "R$"}
        </span>
        <span className="relative inline-block">
          <span
            className={clsx(
              "block text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink",
              VALUE_SIZE[size],
            )}
          >
            {formatted}
          </span>
          <span
            className={clsx(
              "pointer-events-none absolute inset-0 text-transparent",
              VALUE_SIZE[size],
              STROKE_STYLE[size],
            )}
          >
            {formatted}
          </span>
        </span>
      </div>
    </div>
  );
}
