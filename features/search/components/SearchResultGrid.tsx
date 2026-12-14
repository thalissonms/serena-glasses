"use client";
/**
 * Grid e estado vazio de resultados da busca desktop.
 */

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@features/products/utils/formatPrice";
import type { SearchResult } from "@features/search/types/search.types";
import GlassesBag from "@shared/components/layout/svg/GlassesBag.svg";

export function SearchEmptyState({ query, onClear }: { query: string; onClear: () => void }) {
  const { t } = useTranslation("search");
  const router = useRouter();

  return (
    <div className="relative border-4 border-black dark:border-brand-pink shadow-[6px_6px_0_#000] dark:shadow-[6px_6px_0_#FF00B6] bg-brand-pink-light dark:bg-[#1a1a1a] p-12 sm:p-16 overflow-hidden">
      <div className="absolute inset-0 noise-overlay opacity-50 pointer-events-none" />
      <div className="absolute top-4 right-4 sm:top-6 sm:right-8 rotate-[-3deg] pointer-events-none select-none">
        <div className="bg-white dark:bg-[#111] border-2 border-black/10 shadow-[3px_3px_0_#000] p-2 pb-6">
          <GlassesBag className="text-brand-pink/30 dark:text-brand-pink/20" size={64} />
        </div>
      </div>
      <div className="relative text-center max-w-sm mx-auto">
        <h2 className="font-jocham text-3xl sm:text-4xl uppercase text-black dark:text-white mb-3">
          {t("emptyResults.desktopTitle")}
        </h2>
        <p className="font-inter text-sm text-black/60 dark:text-white/50 mb-2">
          {t("results.empty", { q: query })}
        </p>
        <p className="font-inter text-sm text-black/40 dark:text-white/30 mb-8">
          {t("results.emptyHint")}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="font-poppins font-bold text-xs uppercase tracking-wider bg-brand-pink text-white border-2 border-black px-5 py-3 shadow-[4px_4px_0_#000] hover:shadow-[6px_6px_0_#000] hover:-translate-y-0.5 active:shadow-none active:translate-y-0 transition-all cursor-pointer"
          >
            {t("suggestions")} →
          </button>
          <button
            type="button"
            onClick={onClear}
            className="font-poppins font-bold text-xs uppercase tracking-wider bg-transparent text-black dark:text-white border-2 border-black dark:border-brand-pink px-5 py-3 shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#FF00B6] hover:shadow-[6px_6px_0_#000] hover:-translate-y-0.5 active:shadow-none active:translate-y-0 transition-all cursor-pointer"
          >
            {t("emptyResults.clearCta")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SearchResultGrid({ results }: { results: SearchResult[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {results.map((item) => {
        const img = item.images.find((i) => i.isPrimary) ?? item.images[0];
        return (
          <Link
            key={item.id}
            href={`/products/${item.slug}`}
            className="group block bg-white dark:bg-[#1a1a1a] border-2 border-black dark:border-brand-pink-light shadow-[4px_4px_0px_#000] hover:shadow-[6px_6px_0_#FF00B6] hover:-translate-y-1 transition-all duration-300"
          >
            <div className="relative aspect-square border-b-2 border-black dark:border-brand-pink/30 bg-pink-50 dark:bg-[#0a0a0a] overflow-hidden">
              {img ? (
                <Image
                  src={img.url}
                  alt={img.alt ?? item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-brand-pink/20 text-4xl font-jocham">
                  ✦
                </div>
              )}
            </div>
            <div className="p-3">
              {item.subcategories?.[0] && (
                <p className="text-[10px] font-poppins font-semibold text-brand-pink uppercase tracking-wider mb-1">
                  {item.subcategories[0].label_pt}
                </p>
              )}
              <h3 className="font-poppins font-bold text-sm text-black dark:text-white leading-tight mb-2 line-clamp-2">
                {item.name}
              </h3>
              <div className="flex items-baseline gap-1.5">
                <span className="font-yellowtail text-xl text-brand-pink leading-none">
                  {formatPrice(item.price)}
                </span>
                {item.compareAtPrice && (
                  <span className="text-xs text-gray-400 font-inter line-through">
                    {formatPrice(item.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function SearchResultSkeletons() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse bg-brand-pink/5 border-2 border-black/10 dark:border-brand-pink/10"
          style={{ aspectRatio: "3/4" }}
        />
      ))}
    </div>
  );
}
