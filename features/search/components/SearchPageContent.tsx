"use client";
/**
 * Component: SearchPageContent — página desktop de busca no tema Y2K da vitrine.
 *
 * Exibe hero em Y2KPanel com PageTitle ou cabeçalho compacto com filtros ativos e grade
 * de resultados SSR/client sobre o canvas em grade claro/escuro.
 *
 * Usado em: src/app/(app)/search/page.tsx.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useSearch } from "@features/search/hooks/useSearch";
import PageTitle from "@shared/components/ui/PageTitle";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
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

export function SearchPageContent({
  query: initialQuery,
  initialResults,
  initialFilters = {},
}: Props) {
  const { t } = useTranslation("search");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQ, setDebouncedQ] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [hasInteracted, setHasInteracted] = useState(false);

  const { data: liveResults = [], isFetching } = useSearch(debouncedQ, filters);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const hasFilters = Boolean(filters.subcategory || filters.shape || filters.color);
  const results = hasInteracted
    ? liveResults
    : liveResults.length > 0
      ? liveResults
      : initialResults;
  const activeQuery = hasInteracted ? debouncedQ : initialQuery;
  const hasQuery = activeQuery.trim().length >= 2 || hasFilters;
  const effectiveLabel =
    activeQuery.trim() || filters.subcategory || filters.shape || filters.color || "";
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

      <div className="bg-grid min-h-screen w-full bg-brand-light-surface-0 px-4 py-10 pb-20 text-brand-black transition-colors sm:px-8 lg:px-20 dark:bg-brand-dark-surface-0 dark:text-brand-white">
        <div className="mx-auto max-w-7xl">
          {!hasQuery ? (
            <div className="flex flex-col items-center gap-8 py-6">
              <PageTitle title={t("title")} />

              <Y2KPanel className="w-full max-w-3xl">
                <Y2KPanelHeader
                  left={
                    <span className={Y2K_PANEL_TITLE_CLASS}>
                      ✦ Serena Glasses ✦
                    </span>
                  }
                />
                <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
                  <HeroSearchInput
                    value={query}
                    onChange={handleChange}
                    onClear={handleClearSearch}
                    loading={isFetching && debouncedQ.length >= 2}
                    inputRef={inputRef}
                  />
                  <p className="mt-4 font-mono text-xs font-bold tracking-widest text-brand-black/55 uppercase dark:text-brand-pink-light/70">
                    {t("promptShort")}
                  </p>
                  <SearchCategoryChips onSelect={handleCategorySelect} />
                </div>
              </Y2KPanel>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <Y2KPanel>
                <Y2KPanelHeader
                  left={
                    <h1 className={`truncate ${Y2K_PANEL_TITLE_CLASS}`}>
                      {t("results.title")} “{effectiveLabel}”
                    </h1>
                  }
                  right={
                    !isFetching && results.length > 0 ? (
                      <span
                        className="rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 px-2.5 py-1 font-mono text-xs font-black text-brand-black uppercase dark:bg-brand-dark-surface-0 dark:text-brand-white"
                        aria-live="polite"
                        aria-atomic="true"
                      >
                        {t("results.count", { count: results.length })}
                      </span>
                    ) : undefined
                  }
                />
                <div className="px-5 pt-2 pb-5">
                  <CompactSearchBar
                    value={query}
                    onChange={handleChange}
                    onClear={handleClearSearch}
                    loading={isFetching}
                    inputRef={inputRef}
                  />
                </div>
              </Y2KPanel>

              <div aria-live="polite" aria-busy={isFetching}>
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
      </div>
    </>
  );
}
