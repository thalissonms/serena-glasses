"use client";
/**
 * Component: NavSearch — busca da topbar com ícone compacto abaixo de 2xl e barra inline em 2xl+.
 *
 * Reutiliza SearchInput e ButtonIconY2K com dropdown de resultados em tempo real via debounce,
 * mantendo a navbar livre de overflow em viewports intermediários (1024px–1535px).
 *
 * Usado em: Nav.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@features/products/utils/formatPrice";
import { useSearch } from "@features/search/hooks/useSearch";
import { SearchInput } from "@shared/components/forms/inputs/SearchInput";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import type { SearchResult } from "@features/search/types/search.types";

export const NavSearch = () => {
  const { t } = useTranslation("search");
  const [query, setQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isCompactOpen, setIsCompactOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const { data: results = [], isFetching } = useSearch(debouncedQ);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(val.length >= 2);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebouncedQ(val), 300);
  }, []);

  const handleClear = useCallback(() => {
    setQuery("");
    setDebouncedQ("");
    setIsOpen(false);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setIsCompactOpen(false);
      setQuery("");
      setDebouncedQ("");
    }
  };

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsCompactOpen(false);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const preview = results.slice(0, 8);

  const resultsPanel = isOpen ? (
    <div className="overflow-x-hidden border-4 border-brand-black bg-brand-light-surface-2 shadow-[6px_6px_0px] shadow-brand-black dark:bg-brand-dark-surface-2">
      {isFetching ? (
        <ul className="divide-y divide-black/10 dark:divide-brand-pink/20">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3 px-3 py-2.5">
              <div className="h-10 w-10 shrink-0 animate-pulse bg-brand-pink/10" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 w-3/4 animate-pulse rounded-none bg-brand-pink/10" />
                <div className="h-2 w-1/2 animate-pulse rounded-none bg-brand-pink/10" />
              </div>
              <div className="h-4 w-10 animate-pulse rounded-none bg-brand-pink/10" />
            </li>
          ))}
        </ul>
      ) : preview.length === 0 && debouncedQ.length >= 2 ? (
        <div className="px-4 py-6 text-center">
          <span className="mb-2 block font-jocham text-3xl text-brand-info/40 dark:text-brand-pink-light/60">
            ✦
          </span>
          <p className="font-poppins text-xs font-bold tracking-wider text-brand-black/60 uppercase dark:text-brand-white/60">
            {t("results.empty", { q: debouncedQ })}
          </p>
        </div>
      ) : (
        <ul className="max-h-96 divide-y divide-black/10 overflow-x-hidden overflow-y-auto dark:divide-brand-pink/20">
          {preview.map((item: SearchResult) => {
            const img = item.images.find((i) => i.isPrimary) ?? item.images[0];
            return (
              <li key={item.id}>
                <a
                  href={`/products/${item.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 transition-all duration-150 hover:translate-x-0.5 hover:bg-brand-pink-light/60 dark:hover:bg-brand-pink/10"
                >
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden border border-brand-black/10 bg-pink-50 dark:border-brand-pink/20 dark:bg-[#0a0a0a]">
                    {img ? (
                      <Image
                        src={img.url}
                        alt={img.alt ?? item.name}
                        fill
                        sizes="40px"
                        className="object-contain p-0.5"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center font-jocham text-lg text-brand-pink/30">
                        ✦
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-poppins text-xs font-bold text-brand-black dark:text-brand-white">
                      {item.name}
                    </p>
                    {item.subcategories?.[0] && (
                      <p className="truncate font-poppins text-[10px] tracking-wide text-brand-pink uppercase dark:text-brand-pink-light">
                        {item.subcategories[0].label_pt}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-family-poppins text-sm leading-none font-semibold text-brand-pink italic dark:text-brand-pink-light">
                    {formatPrice(item.price)}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {results.length > 0 && (
        <div className="border-t-2 border-brand-black p-2">
          <a
            href={`/search?q=${encodeURIComponent(debouncedQ)}`}
            className="flex w-full items-center justify-center gap-2 border-2 border-brand-black bg-brand-pink py-2.5 font-poppins text-xs font-black tracking-wider text-brand-white uppercase shadow-[4px_4px_0] shadow-brand-black transition-all duration-150 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            {t("seeAll", { count: results.length })}
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  ) : null;

  return (
    <div ref={wrapperRef} className="relative hidden md:block">
      <div className="flex items-center 2xl:hidden">
        <ButtonIconY2K
          icon={Search}
          label={t("placeholder")}
          isActive={isCompactOpen}
          onClick={() => setIsCompactOpen((prev) => !prev)}
        />
        {isCompactOpen && (
          <div className="absolute top-full right-0 z-200 mt-3 flex w-80 flex-col gap-3 rounded-lg border-4 border-brand-black/80 bg-brand-light-surface-2 p-3 shadow-[6px_6px_0px] shadow-brand-purple sm:w-96 dark:border-brand-pink dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90">
            <SearchInput
              value={query}
              onChange={handleChange}
              onClear={handleClear}
              onKeyDown={handleKeyDown}
              onFocus={() => query.length >= 2 && setIsOpen(true)}
              placeholder={t("placeholder")}
              ariaLabel={t("placeholder")}
              loading={isFetching && query.length >= 2}
              autoFocus
              className="w-full"
            />
            {resultsPanel}
          </div>
        )}
      </div>

      <div className="group relative hidden 2xl:block">
        <div className="absolute inset-0 rotate-2 transform border-2 border-brand-black bg-brand-pink-light shadow-[4px_4px_0px] shadow-brand-black dark:bg-brand-black" />
        <SearchInput
          value={query}
          onChange={handleChange}
          onClear={handleClear}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder={t("placeholder")}
          ariaLabel={t("placeholder")}
          loading={isFetching && query.length >= 2}
          className="w-54 -rotate-2 border-black/80 group-focus-within:border-brand-black-dark focus-within:rotate-0 dark:border-brand-pink-light group-focus-within:dark:border-brand-pink"
        />
        {isOpen && (
          <div className="absolute top-10 -left-1/2 z-200 mt-2 w-md">{resultsPanel}</div>
        )}
      </div>
    </div>
  );
};
