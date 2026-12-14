"use client";
/**
 * Página de busca desktop: hero inicial, barra compacta com filtros/chips e grid SSR + client.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useSearch } from "@features/search/hooks/useSearch";
import type { SearchFilters, SearchResult } from "../types/search.types";
import {
  CompactSearchBar,
  HeroSearchInput,
  SearchCategoryChips,
  SearchMarqueeBar,
} from "./SearchDesktopParts";
import {
  SearchEmptyState,
  SearchResultGrid,
  SearchResultSkeletons,
} from "./SearchResultGrid";

interface Props {
  query: string;
  initialResults: SearchResult[];
  initialFilters?: SearchFilters;
}

function buildSearchUrl(q: string, filters: SearchFilters): string {
  const sp = new URLSearchParams();
  if (q.trim().length >= 2) sp.set("q", q.trim());
  if (filters.subcategory) sp.set("subcategory", filters.subcategory);
  if (filters.shape) sp.set("shape", filters.shape);
  if (filters.color) sp.set("color", filters.color);
  const qs = sp.toString();
  return qs ? `/search?${qs}` : "/search";
}

export function SearchPageContent({ query: initialQuery, initialResults, initialFilters = {} }: Props) {
  const { t } = useTranslation("search");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQ, setDebouncedQ] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [hasInteracted, setHasInteracted] = useState(false);

  const { data: liveResults = [], isFetching } = useSearch(debouncedQ, filters);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const hasFilters = Boolean(filters.subcategory || filters.shape || filters.color);
  const results = hasInteracted ? liveResults : liveResults.length > 0 ? liveResults : initialResults;
  const activeQuery = hasInteracted ? debouncedQ : initialQuery;
  const hasQuery = activeQuery.trim().length >= 2 || hasFilters;
  const effectiveLabel = activeQuery.trim() || filters.subcategory || filters.shape || filters.color || "";
  const isEmpty = hasQuery && !isFetching && results.length === 0;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setQuery(val);
      setHasInteracted(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setDebouncedQ(val);
        router.replace(buildSearchUrl(val, filters), { scroll: false });
      }, 300);
    },
    [filters, router],
  );

  function handleClearSearch() {
    setQuery("");
    setDebouncedQ("");
    setFilters({});
    setHasInteracted(true);
    router.replace("/search", { scroll: false });
  }

  function handleCategorySelect(slug: string) {
    const nextFilters = { ...filters, subcategory: slug };
    setFilters(nextFilters);
    setHasInteracted(true);
    router.push(buildSearchUrl(query, nextFilters));
  }

  return (
    <>
      {!hasQuery && <SearchMarqueeBar />}

      <div className="min-h-screen bg-[#FFF0FA] dark:bg-brand-pink-bg-dark text-black dark:text-white transition-colors">
        {!hasQuery ? (
          <section className="relative overflow-hidden border-b-4 border-black dark:border-brand-pink/30">
            <div className="noise-overlay absolute inset-0 opacity-25 pointer-events-none z-0" />
            <span
              className="absolute right-8 top-1/2 -translate-y-1/2 font-jocham text-[160px] text-brand-pink/5 dark:text-brand-pink/8 leading-none select-none pointer-events-none z-0"
              aria-hidden="true"
            >
              ✦
            </span>
            <div className="absolute top-10 left-10 w-20 h-20 border-4 border-brand-pink/10 rotate-12 pointer-events-none z-0" />
            <div className="absolute bottom-8 right-1/4 w-10 h-10 border-4 border-brand-pink/10 -rotate-6 pointer-events-none z-0" />

            <div className="relative z-10 py-20 px-4 sm:px-8 text-center">
              <p className="font-poppins text-[10px] uppercase tracking-[0.45em] text-brand-pink/60 dark:text-brand-pink/50 mb-3">
                ✦ Serena Glasses ✦
              </p>
              <h1 className="font-jocham text-6xl sm:text-8xl uppercase text-black dark:text-white leading-none mb-10">
                {t("title")}
              </h1>
              <HeroSearchInput
                value={query}
                onChange={handleChange}
                onClear={handleClearSearch}
                loading={isFetching && debouncedQ.length >= 2}
                inputRef={inputRef}
              />
              <p className="font-poppins text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 mt-4">
                {t("promptShort")}
              </p>
              <SearchCategoryChips onSelect={handleCategorySelect} />
            </div>
          </section>
        ) : (
          <section className="border-b-4 border-black dark:border-brand-pink/30 bg-brand-pink-light/30 dark:bg-brand-pink-dark/30 py-6 px-4 sm:px-8 lg:px-20">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-5">
                <h1 className="font-jocham text-4xl sm:text-5xl uppercase text-black dark:text-white leading-none">
                  {t("results.title")}{" "}
                  <span className="font-yellowtail text-brand-pink normal-case">
                    &ldquo;{effectiveLabel}&rdquo;
                  </span>
                </h1>
                {!isFetching && results.length > 0 && (
                  <p className="text-gray-500 dark:text-gray-400 font-poppins text-sm sm:mb-1 shrink-0" aria-live="polite" aria-atomic="true">
                    {t("results.count", { count: results.length })}
                  </p>
                )}
              </div>
              <CompactSearchBar
                value={query}
                onChange={handleChange}
                onClear={handleClearSearch}
                loading={isFetching}
                inputRef={inputRef}
              />
            </div>
          </section>
        )}

        {hasQuery && (
          <div className="py-10 px-4 sm:px-8 lg:px-20" aria-live="polite" aria-busy={isFetching}>
            <div className="max-w-7xl mx-auto">
              {isEmpty ? (
                <SearchEmptyState query={effectiveLabel} onClear={handleClearSearch} />
              ) : isFetching ? (
                <SearchResultSkeletons />
              ) : (
                <SearchResultGrid results={results} />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
