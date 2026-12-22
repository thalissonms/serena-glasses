"use client";
/**
 * Component: SearchDesktopParts — marquee, inputs e chips de categoria da busca desktop Y2K.
 *
 * Reutiliza SearchInput e PillY2K para manter coerência visual com ProductsPageContent.
 *
 * Usado em: SearchPageContent.
 */
import { useTranslation } from "react-i18next";
import { useSearchFacets } from "@features/search/hooks/useSearch";
import { SearchInput } from "@shared/components/forms/inputs/SearchInput";
import { PillY2K } from "@shared/components/ui/Pills";
import { pickLocale } from "@shared/utils/pickLocale";

export function SearchMarqueeBar() {
  const { t } = useTranslation("search");
  const text = Array(20).fill(`✦ ${t("title").toUpperCase()}`).join("  ");
  return (
    <div className="overflow-hidden border-b-2 border-brand-black/20 bg-brand-pink-light/60 py-2 dark:border-brand-pink/30 dark:bg-brand-dark-surface-1">
      <p className="animate-marquee font-mono text-[11px] font-black tracking-[0.35em] whitespace-nowrap text-brand-pink uppercase dark:text-brand-pink-light">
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

export function HeroSearchInput({
  value,
  onChange,
  onClear,
  loading,
  inputRef,
}: SearchBarProps) {
  const { t } = useTranslation("search");
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <SearchInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        onClear={value ? onClear : undefined}
        placeholder={t("placeholder")}
        ariaLabel={t("placeholder")}
        loading={loading}
        size="lg"
        className="rounded-md border-3 border-brand-black/80 bg-brand-light-surface-0 shadow-[4px_4px_0px] shadow-brand-purple transition-all duration-150 focus-within:shadow-[2px_2px_0px] dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/90"
      />
    </div>
  );
}

export function CompactSearchBar({
  value,
  onChange,
  onClear,
  loading,
  inputRef,
}: SearchBarProps) {
  const { t } = useTranslation("search");
  return (
    <div className="relative w-full">
      <SearchInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        onClear={onClear}
        placeholder={t("placeholder")}
        ariaLabel={t("placeholder")}
        loading={loading}
        className="rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 shadow-[3px_3px_0px] shadow-brand-purple/60 dark:border-brand-pink/80 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/70"
      />
    </div>
  );
}

export function SearchCategoryChips({ onSelect }: { onSelect: (slug: string) => void }) {
  const { t, i18n } = useTranslation("search");
  const { data: facets } = useSearchFacets();
  const chips = (facets?.subcategories ?? [])
    .filter((sub, index, self) => self.findIndex((item) => item.slug === sub.slug) === index)
    .slice(0, 6);

  if (chips.length === 0) return null;

  return (
    <div className="mt-8 w-full">
      <div className="mb-4 flex items-center justify-center gap-3">
        <div className="h-0.5 w-10 bg-brand-pink/40" />
        <span className="font-mono text-[11px] font-black tracking-[0.25em] text-brand-black/60 uppercase dark:text-brand-pink-light/70">
          {t("suggestions")}
        </span>
        <span className="text-sm text-brand-pink" aria-hidden="true">✦</span>
        <div className="h-0.5 w-10 bg-brand-pink/40" />
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        {chips.map((sub) => (
          <PillY2K key={sub.slug} active={false} onClick={() => onSelect(sub.slug)}>
            {pickLocale(sub, i18n.language)}
          </PillY2K>
        ))}
      </div>
    </div>
  );
}
