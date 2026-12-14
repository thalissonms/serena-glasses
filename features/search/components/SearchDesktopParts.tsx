"use client";
/**
 * Cabeçalhos e barra de sugestões de busca desktop.
 */

import { useTranslation } from "react-i18next";
import { useSearchFacets } from "@features/search/hooks/useSearch";
import { SearchInput } from "@shared/components/forms/inputs/SearchInput";

export function SearchMarqueeBar() {
  const { t } = useTranslation("search");
  const text = Array(20).fill(`✦ ${t("title").toUpperCase()}`).join("  ");
  return (
    <div className="overflow-hidden border-b-2 border-black/10 dark:border-brand-pink/10 py-2.5 bg-brand-pink-light/40 dark:bg-brand-pink-dark/30">
      <p className="animate-marquee whitespace-nowrap font-poppins text-[10px] uppercase tracking-[0.4em] text-brand-pink/60 dark:text-brand-pink/40">
        {text}
      </p>
    </div>
  );
}

interface SearchBarProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  loading: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function HeroSearchInput({ value, onChange, onClear, loading, inputRef }: SearchBarProps) {
  const { t } = useTranslation("search");
  return (
    <div className="relative group w-full max-w-2xl mx-auto">
      <div className="absolute inset-0 bg-brand-pink transform rotate-[2.5deg] border-4 border-black" />
      <div className="absolute inset-0 bg-brand-pink-light transform rotate-[1.2deg] border-4 border-black" />
      <SearchInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        onClear={value ? onClear : undefined}
        placeholder={t("placeholder")}
        ariaLabel={t("placeholder")}
        loading={loading}
        size="lg"
        className="relative z-10 border-4 border-black dark:border-brand-pink shadow-[8px_8px_0_#000] focus-within:shadow-[4px_4px_0_#000] focus-within:-translate-y-0.5 transition-all duration-200"
      />
    </div>
  );
}

export function CompactSearchBar({ value, onChange, onClear, loading, inputRef }: SearchBarProps) {
  const { t } = useTranslation("search");
  return (
    <div className="relative group max-w-xl">
      <div className="absolute inset-0 bg-brand-pink transform rotate-[0.7deg] border-2 border-black" />
      <SearchInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        onClear={onClear}
        placeholder={t("placeholder")}
        ariaLabel={t("placeholder")}
        loading={loading}
        className="relative z-10 border-2 border-black dark:border-brand-pink shadow-[4px_4px_0_#000]"
      />
    </div>
  );
}

export function SearchCategoryChips({ onSelect }: { onSelect: (slug: string) => void }) {
  const { t } = useTranslation("search");
  const { data: facets } = useSearchFacets();
  const chips = (facets?.subcategories ?? [])
    .filter((sub, index, self) => self.findIndex((item) => item.slug === sub.slug) === index)
    .slice(0, 6);

  if (chips.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center gap-3 mb-5 justify-center">
        <div className="w-8 h-px bg-brand-pink/30" />
        <span className="font-poppins text-[10px] uppercase tracking-[0.35em] text-black/40 dark:text-white/40">
          {t("suggestions")}
        </span>
        <span className="text-brand-pink/40 text-sm">✦</span>
        <div className="w-8 h-px bg-brand-pink/30" />
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        {chips.map((sub) => (
          <button
            key={sub.slug}
            type="button"
            onClick={() => onSelect(sub.slug)}
            className="px-4 py-2 font-poppins text-xs font-bold uppercase tracking-wider border-2 border-black dark:border-brand-pink bg-transparent text-black dark:text-white hover:bg-brand-pink hover:text-white hover:border-black shadow-[2px_2px_0_#000] dark:shadow-[2px_2px_0_#FF00B6] hover:shadow-[4px_4px_0_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all duration-150 cursor-pointer"
          >
            {sub.label_pt}
          </button>
        ))}
      </div>
    </div>
  );
}
