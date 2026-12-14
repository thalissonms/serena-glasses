"use client";
/**
 * Busca mobile com suporte a consulta textual, filtros combinados e histórico seguro de volta.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import { useSmartBack } from "@shared/navigation/hooks/useBackIntercept";
import { useSearch } from "@features/search/hooks/useSearch";
import type { SearchFilters } from "@features/search/types/search.types";
import {
  type ActiveFilter,
  SearchMobileHeader,
} from "./SearchMobileParts";
import { SearchFiltersModal, SearchMobileBody } from "./SearchMobileResults";

interface SearchMobileContentProps {
  initialQuery?: string;
  initialFilters?: SearchFilters;
}

export default function SearchMobileContent({
  initialQuery = "",
  initialFilters = {},
}: SearchMobileContentProps) {
  const handleBack = useSmartBack("/products");
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQ, setDebouncedQ] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [showFilters, setShowFilters] = useState(false);

  const { data: results = [], isFetching } = useSearch(debouncedQ, filters);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => {
      clearTimeout(timer);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebouncedQ(val), 300);
  }, []);

  function handleChipClick(term: string) {
    setQuery(term);
    setDebouncedQ(term);
    inputRef.current?.focus();
  }

  const activeFilterChips: ActiveFilter[] = [
    filters.subcategory && { type: "subcategory", value: filters.subcategory, label: filters.subcategory },
    filters.shape && { type: "shape", value: filters.shape, label: filters.shape },
    filters.color && { type: "color", value: filters.color, label: filters.color },
  ].filter(Boolean) as ActiveFilter[];

  const hasActiveFilters = activeFilterChips.length > 0;
  const hasSearchCriteria = debouncedQ.trim().length >= 2 || hasActiveFilters;
  const hasResults = results.length > 0;
  const showEmpty = hasSearchCriteria && !isFetching && !hasResults;

  return (
    <div className="min-h-screen bg-brand-pink-light/60 dark:bg-brand-dark-surface-0 text-black dark:text-white">
      <SearchMobileHeader
        query={query}
        loading={isFetching && hasSearchCriteria}
        inputRef={inputRef}
        activeFilterChips={activeFilterChips}
        onBack={handleBack}
        onChange={handleChange}
        onClearQuery={() => {
          setQuery("");
          setDebouncedQ("");
        }}
        onOpenFilters={() => setShowFilters(true)}
        onRemoveFilter={(type) => setFilters((prev) => ({ ...prev, [type]: undefined }))}
      />

      <SearchMobileBody
        showPopularChips={!hasSearchCriteria}
        isFetching={isFetching && hasSearchCriteria}
        showEmpty={showEmpty}
        hasResults={hasResults}
        results={results}
        onSelectChip={handleChipClick}
      />

      <SearchFiltersModal
        open={showFilters}
        filters={filters}
        onApply={setFilters}
        onClose={() => setShowFilters(false)}
      />
    </div>
  );
}
