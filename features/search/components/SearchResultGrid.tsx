"use client";
/**
 * Component: SearchResultGrid — grade, estado vazio e skeletons de busca desktop em Y2K.
 *
 * Reutiliza Y2KPanel, Y2KPrice, Y2KButton e SmartLink para compatibilidade com rotas @modal
 * ao navegar do desktop diretamente para /products/[slug].
 *
 * Usado em: SearchPageContent.
 */
import Image from "next/image";
import { useTranslation } from "react-i18next";
import type { SearchResult } from "@features/search/types/search.types";
import GlassesBag from "@shared/components/layout/svg/GlassesBag.svg";
import { SmartLink } from "@shared/components/SmartLink";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import {
  Y2K_PANEL_TITLE_CLASS,
  Y2K_PANEL_TITLE_MOBILE_CLASS,
  Y2KPanel,
  Y2KPanelHeader,
} from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import { pickLocale } from "@shared/utils/pickLocale";

export function SearchEmptyState({ query, onClear }: { query: string; onClear: () => void }) {
  const { t } = useTranslation("search");

  return (
    <Y2KPanel className="mx-auto max-w-lg">
      <Y2KPanelHeader
        left={
          <span className={Y2K_PANEL_TITLE_CLASS}>
            {t("emptyResults.desktopTitle")}
          </span>
        }
      />
      <div className="flex flex-col items-center px-8 py-12 text-center">
        <GlassesBag
          className="mb-4 text-brand-pink/80 dark:text-brand-pink-light/80"
          size={56}
        />
        <p className="mb-1.5 font-poppins text-base font-bold text-brand-black dark:text-brand-white">
          {t("results.empty", { q: query })}
        </p>
        <p className="mb-8 font-inter text-sm text-brand-black/65 dark:text-brand-white/70">
          {t("results.emptyHint")}
        </p>
        <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Y2KButton href="/products" variant="primary" size="default" className="w-full sm:w-auto">
            {t("suggestions")} →
          </Y2KButton>
          <Y2KButton variant="ghost" size="default" onClick={onClear} className="w-full sm:w-auto">
            {t("emptyResults.clearCta")}
          </Y2KButton>
        </div>
      </div>
    </Y2KPanel>
  );
}

export function SearchResultGrid({ results }: { results: SearchResult[] }) {
  const { i18n } = useTranslation("search");
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {results.map((item) => {
        const img = item.images.find((i) => i.isPrimary) ?? item.images[0];
        return (
          <SmartLink
            key={item.id}
            href={`/products/${item.slug}`}
            className="group block h-full"
          >
            <Y2KPanel className="h-full transition-transform duration-200 group-hover:-translate-y-1">
              <Y2KPanelHeader
                size="mobile"
                left={
                  <span className={`block truncate ${Y2K_PANEL_TITLE_MOBILE_CLASS}`}>
                    {item.subcategories?.[0] ? pickLocale(item.subcategories[0], i18n.language) : "Serena"}
                  </span>
                }
              />
              <div className="px-3 pb-4 flex flex-1 flex-col gap-3">
                <div className="relative aspect-square overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 dark:border-brand-pink/60 dark:bg-brand-dark-surface-0">
                  {img ? (
                    <Image
                      src={img.url}
                      alt={img.alt ?? item.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center font-jocham text-4xl text-brand-pink/25">
                      ✦
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2">
                  <h3 className="line-clamp-2 font-family-shrikhand text-xl leading-tight tracking-wide text-brand-pink text-shadow-[1.5px_1.5px_0px] text-shadow-brand-dark-surface-1 dark:text-brand-white">
                    {item.name}
                  </h3>
                  <Y2KPrice
                    cents={item.price}
                    compareAtCents={item.compareAtPrice}
                    size="md"
                    className="items-start!"
                  />
                </div>
              </div>
            </Y2KPanel>
          </SmartLink>
        );
      })}
    </div>
  );
}

export function SearchResultSkeletons() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="flex aspect-3/4 animate-pulse flex-col gap-3 rounded-lg border-4 border-brand-black/30 bg-brand-light-surface-2 p-2.5 shadow-[4px_4px_0px] shadow-brand-purple/25 dark:border-brand-pink/30 dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/25"
        >
          <div className="h-8 w-full rounded-md bg-brand-pink/20 dark:bg-brand-pink/15" />
          <div className="aspect-square w-full rounded-md border-2 border-brand-black/15 bg-brand-light-surface-0 dark:border-brand-pink/20 dark:bg-brand-dark-surface-0" />
          <div className="h-4 w-3/4 rounded-sm bg-brand-pink/15" />
          <div className="h-6 w-1/2 rounded-sm bg-brand-pink/20" />
        </div>
      ))}
    </div>
  );
}
