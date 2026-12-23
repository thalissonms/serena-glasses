"use client";
/**
 * Component: ProductColorSelect — seletor de variantes de cor no estilo glossy Y2K.
 *
 * Agrupa cores únicas, indica variantes indisponíveis e destaca a cor selecionada com
 * borda contrastada e sombra sólida em claro/escuro.
 *
 * Usado em: ProductInfo (desktop) e ProductMobileContent (mobile).
 */
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import type { Product } from "@features/products/types/product.types";

export default function ProductColorSelect({
  product,
  selectedColor,
  onColorChange,
}: {
  product: Product;
  selectedColor: number;
  onColorChange: (index: number) => void;
}) {
  const { t } = useTranslation("products");

  const uniqueColors = product.variants.filter(
    (v, i, arr) => arr.findIndex((x) => x.color.slug === v.color.slug) === i,
  );

  const activeColor = uniqueColors[selectedColor] ?? uniqueColors[0];
  if (uniqueColors.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs tracking-wider uppercase">
        <span className="font-bold text-brand-black/65 dark:text-brand-pink-light">
          {t("page.colorLabel")}
        </span>
        <span className="font-black text-brand-black dark:text-brand-white">
          {activeColor?.color.name}
        </span>
        {activeColor && !activeColor.inStock && (
          <span className="rounded-sm border border-brand-danger/60 bg-brand-danger/10 px-1.5 py-0.5 text-[10px] font-black text-brand-danger">
            {t("card.outOfStock")}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {uniqueColors.map((variant, i) => {
          const isSelected = selectedColor === i;
          const label = variant.inStock
            ? variant.color.name
            : `${variant.color.name} (${t("card.outOfStock")})`;

          return (
            <button
              key={variant.color.slug}
              type="button"
              onClick={() => onColorChange(i)}
              title={label}
              aria-label={label}
              aria-pressed={isSelected}
              style={{ backgroundColor: variant.color.hex }}
              className={clsx(
                "relative h-8 w-8 cursor-pointer rounded-md border-2 transition-all duration-150 md:h-7 md:w-7",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2",
                !variant.inStock && "opacity-40 grayscale-50",
                isSelected
                  ? "scale-110 border-brand-black/85 shadow-[2px_2px_0px] shadow-brand-purple ring-2 ring-brand-pink dark:border-brand-white dark:shadow-brand-pink/80 dark:ring-brand-pink-light"
                  : "border-brand-black/50 hover:scale-105 dark:border-brand-white/40",
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 left-0.5 h-3 w-3 rounded-xs bg-brand-white/35"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
