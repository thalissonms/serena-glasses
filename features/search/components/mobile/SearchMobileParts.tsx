"use client";
/**
 * Cabeçalho fixo com input de busca, chips de filtros ativos e botão de gaveta mobile.
 */

import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import SlidesHeart from "@shared/components/layout/svg/Slides.svg";
import BadgeCounter from "@shared/navigation/components/BadgeCounter";
import { SearchInput } from "@shared/components/forms/inputs/SearchInput";
import type { SearchFilters } from "@features/search/types/search.types";
import { FilterChip } from "./FilterChip";

export type ActiveFilter = { type: keyof SearchFilters; value: string; label: string };

interface MobileHeaderProps {
  query: string;
  loading: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  activeFilterChips: ActiveFilter[];
  onBack: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearQuery: () => void;
  onOpenFilters: () => void;
  onRemoveFilter: (type: keyof SearchFilters) => void;
}

export function SearchMobileHeader({
  query,
  loading,
  inputRef,
  activeFilterChips,
  onBack,
  onChange,
  onClearQuery,
  onOpenFilters,
  onRemoveFilter,
}: MobileHeaderProps) {
  const { t } = useTranslation(["search", "general"]);

  return (
    <header className="w-full sticky top-0 z-50 bg-brand-pink-light/80 dark:bg-brand-dark-surface-0 backdrop-blur-3xl border-b-2 border-brand-pink/20 dark:border-brand-dark-surface-2/40 border-dashed">
      <div className="flex items-center gap-2 px-2 py-2 h-16">
        <button
          type="button"
          onClick={onBack}
          aria-label={t("general:actions.back")}
          className="p-2 shrink-0 cursor-pointer focus:outline-0"
        >
          <ArrowLeft
            className="w-6.5 h-6.5 text-brand-black/80 dark:text-brand-pink-light"
            strokeWidth={2.5}
            aria-hidden="true"
          />
        </button>

        <div
          className={clsx(
            "w-10 flex-1 relative group",
            "[clip-path:polygon(0%_0%,calc(100%-10px)_0%,100%_10px,100%_100%,calc(0%+10px)_100%,0%_calc(100%-10px))]",
          )}
        >
          <div className="p-px bg-brand-black/75 dark:bg-brand-white/75 rounded-tl-md rounded-br-md focus-within:bg-brand-pink dark:focus-within:bg-brand-purple">
            <SearchInput
              ref={inputRef}
              value={query}
              onChange={onChange}
              placeholder={t("placeholder")}
              ariaLabel={t("placeholder")}
              onClear={onClearQuery}
              loading={loading}
              autoFocus
              className={clsx(
                "border-none rounded-tl-[5px] rounded-br-[5px] transition-all duration-300 font-semibold",
                "[clip-path:polygon(0%_0%,calc(100%-9.5px)_0%,100%_9.5px,100%_100%,calc(0%+9.5px)_100%,0%_calc(100%-9.5px))]",
              )}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenFilters}
          aria-label={t("openFilters")}
          className="p-2 shrink-0 transition-all cursor-pointer text-black dark:text-brand-white hover:bg-brand-pink hover:text-brand-white hover:border-brand-black"
        >
          <div className="relative">
            <SlidesHeart
              className="w-6.25 h-6.25 text-brand-black/80 dark:text-brand-pink-light"
              strokeWidth={10}
              aria-hidden="true"
            />
            {activeFilterChips.length > 0 && (
              <div className="absolute -top-1 -right-1">
                <BadgeCounter count={activeFilterChips.length} />
              </div>
            )}
          </div>
        </button>
      </div>

      {activeFilterChips.length > 0 && (
        <div className="flex gap-2 px-4 pb-4 flex-wrap">
          {activeFilterChips.map((f) => (
            <FilterChip key={f.type} label={f.label} onRemove={() => onRemoveFilter(f.type)} />
          ))}
        </div>
      )}
    </header>
  );
}
