"use client";
/**
 * Component: ProductEditorial — bloco editorial de descrição e métricas do produto em Y2K.
 *
 * Apresenta texto descritivo dentro de Y2KPanel ao lado de quatro cartões sticker com
 * proteção UV, quantidade de cores, peso e prazo de troca.
 *
 * Usado em: ProductDescription.
 */
import { useTranslation } from "react-i18next";
import type { Product } from "@features/products/types/product.types";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

interface ProductEditorialProps {
  product: Pick<Product, "name" | "description" | "uvProtection" | "weight" | "variants">;
}

export default function ProductEditorial({ product }: ProductEditorialProps) {
  const { t } = useTranslation("products");
  const uniqueColorCount = new Set(product.variants.map((v) => v.color.slug)).size;

  const stats = [
    { num: product.uvProtection ? "UV400" : "–", sub: t("description.stats.protectionLabel") },
    { num: `${uniqueColorCount}`, sub: t("description.stats.colorsLabel") },
    { num: product.weight ? `${product.weight}g` : "–", sub: t("description.stats.weightLabel") },
    { num: "7d", sub: t("description.stats.exchangeLabel") },
  ];

  return (
    <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 md:gap-8">
      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <span className={Y2K_PANEL_TITLE_CLASS}>
              {product.name}
            </span>
          }
        />
        <div className="flex flex-1 flex-col justify-center px-6 pt-3 pb-6">
          <h2 className="font-family-shrikhand text-3xl leading-tight tracking-wide text-brand-pink text-shadow-[2px_2px_0px] text-shadow-brand-dark-surface-1 sm:text-4xl dark:text-brand-white">
            {product.name}
          </h2>
          {product.description && (
            <p className="mt-4 font-inter text-sm leading-relaxed text-brand-black/75 sm:text-base dark:text-brand-white/80">
              {product.description}
            </p>
          )}
        </div>
      </Y2KPanel>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <div
            key={s.num + s.sub}
            className="flex flex-col justify-center gap-1 rounded-lg border-3 border-brand-black/75 bg-brand-light-surface-2 p-5 shadow-[4px_4px_0px] shadow-brand-purple dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90"
          >
            <span className="font-family-jocham text-3xl leading-none text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink [-webkit-text-stroke:1px_rgba(0,0,0,0.4)] sm:text-4xl">
              {s.num}
            </span>
            <span className="mt-1 font-mono text-[11px] font-black tracking-widest text-brand-black/65 uppercase dark:text-brand-pink-light">
              {s.sub}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
