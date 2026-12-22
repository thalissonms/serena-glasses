"use client";
/**
 * Corpo, chips populares e bottom-sheet de filtros da busca mobile.
 */

import { Frown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, m } from "framer-motion";
import { PillY2K } from "@shared/components/ui/Pills";
import { ListItemMobile } from "@shared/components/ui/ListItemMobile";
import { EmptyListMobile } from "@shared/components/ui/EmptyListMobile";
import type { SearchFilters, SearchResult } from "@features/search/types/search.types";
import { POPULAR_CHIPS } from "../../consts/popularSearch.const";
import { SearchResultSkeleton } from "./SearchResultSkeleton";
import { FiltersSheet } from "./FiltersSheet";

export function SearchMobilePopularChips({ onSelect }: { onSelect: (term: string) => void }) {
  const { t } = useTranslation("search");
  return (
    <div className="relative z-10 flex flex-col items-center justify-center py-12 px-6 text-center">
      <p className="font-poppins text-[14px] text-brand-pink/75 dark:text-brand-purple/75 font-black uppercase tracking-widest mb-6">
        {t("promptShort")}
      </p>
      <div className="flex gap-2 flex-wrap justify-center -mt-4">
        {POPULAR_CHIPS.map((chip) => (
          <PillY2K key={chip} active={false} onClick={() => onSelect(chip)}>
            {chip}
          </PillY2K>
        ))}
      </div>
    </div>
  );
}

export function SearchMobileBody({
  showPopularChips,
  isFetching,
  showEmpty,
  hasResults,
  results,
  onSelectChip,
}: {
  showPopularChips: boolean;
  isFetching: boolean;
  showEmpty: boolean;
  hasResults: boolean;
  results: SearchResult[];
  onSelectChip: (term: string) => void;
}) {
  const { t } = useTranslation("search");

  return (
    <div className="relative pb-20">
      {showPopularChips && <SearchMobilePopularChips onSelect={onSelectChip} />}

      {isFetching && (
        <div className="relative z-10">
          {Array.from({ length: 5 }).map((_, i) => (
            <SearchResultSkeleton key={i} />
          ))}
        </div>
      )}

      {showEmpty && (
        <EmptyListMobile
          mainText={t("emptyResults.title")}
          subText={t("results.emptyHint")}
          icon={<Frown className="w-16 h-16 text-brand-pink dark:text-brand-pink-light" />}
        />
      )}

      {!isFetching && hasResults && (
        <>
          <div
            className="relative z-10 border-b border-brand-pink/30 bg-brand-pink/10 px-4 py-2 dark:border-brand-pink/25 dark:bg-brand-pink/15"
            aria-live="polite"
          >
            <p className="font-mono text-[11px] font-bold tracking-widest text-brand-black/80 uppercase dark:text-brand-pink-light">
              {t("results.listHeader", { count: results.length })}
            </p>
          </div>

          <ul className="relative z-10 divide-y divide-black/10 dark:divide-brand-pink/10 mt-2 px-1" aria-busy={isFetching}>
            <AnimatePresence initial={false}>
              {results.map((item, idx) => {
                const img = item.images.find((i) => i.isPrimary) ?? item.images[0];
                return (
                  <ListItemMobile
                    key={item.id}
                    href={`/products/${item.slug}`}
                    name={item.name}
                    price={item.price}
                    compareAtPrice={item.compareAtPrice}
                    image={img}
                    index={idx}
                  />
                );
              })}
            </AnimatePresence>
          </ul>
        </>
      )}
    </div>
  );
}

export function SearchFiltersModal({
  open,
  filters,
  onApply,
  onClose,
}: {
  open: boolean;
  filters: SearchFilters;
  onApply: (next: SearchFilters) => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-299 bg-black/40 backdrop-blur-sm"
          />
          <FiltersSheet filters={filters} onApply={onApply} onClose={onClose} />
        </>
      )}
    </AnimatePresence>
  );
}
