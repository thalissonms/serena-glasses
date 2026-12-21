/**
 * Component: MobileNav — menu de navegação mobile com categorias dinâmicas e busca direta.
 *
 * Renderiza links localizados via `pickLocale` e formulário de busca redirecionando para `/search`.
 *
 * Usado em: NavMobileTopBar.
 */
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import type { TFunction } from "i18next";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCategories } from "@features/categories/hooks/useCategories";
import type { CategoryWithSubs } from "@features/categories/types/category.types";
import { pickLocale } from "@shared/utils/pickLocale";
import { isActive, isNavActive } from "../../utils/isActive";

type Page = { href: string; label: string };

function categoryToPage(c: CategoryWithSubs, lang: string): Page {
  const href = c.kind === "flag" && c.href_override ? c.href_override : `/products?category=${c.slug}`;
  return { href, label: pickLocale(c, lang) };
}

export const MobileNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { data: categories } = useCategories();
  const { i18n, t } = useTranslation("nav");
  const pages: Page[] = (categories ?? []).map((c) => categoryToPage(c, i18n.language));

  return (
    <Suspense fallback={<MobileNavFallback pages={pages} t={t} onNavigate={onNavigate} />}>
      <MobileNavInner pages={pages} t={t} onNavigate={onNavigate} />
    </Suspense>
  );
};

function MobileNavFallback({
  pages,
  t,
  onNavigate,
}: {
  pages: Page[];
  t: TFunction<"nav">;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <MobileNavUI
      pages={pages}
      isItemActive={(href) => isActive(pathname, href.split("?")[0])}
      t={t}
      onNavigate={onNavigate}
    />
  );
}

function MobileNavInner({
  pages,
  t,
  onNavigate,
}: {
  pages: Page[];
  t: TFunction<"nav">;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return (
    <MobileNavUI
      pages={pages}
      isItemActive={(href) => isNavActive(pathname, searchParams, href)}
      t={t}
      onNavigate={onNavigate}
    />
  );
}

function MobileNavUI({
  pages,
  isItemActive,
  t,
  onNavigate,
}: {
  pages: Page[];
  isItemActive: (href: string) => boolean;
  t: TFunction<"nav">;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }
  return (
    <div className="lg:hidden mt-6 pb-4">
      <div className="flex flex-col gap-3">
        {pages.map((item) => {
          const active = isItemActive(item.href);
          return (
            <div key={item.href} className="relative">
              <div
                className={clsx(
                  "absolute inset-0 transform rotate-0.2 border-2 border-brand-black-dark transition-transform duration-300",
                  "shadow-[3px_3px_0px] shadow-brand-black-dark dark:shadow-brand-pink-light",
                  active
                    ? "-rotate-1 bg-black dark:bg-brand-pink"
                    : "dark:bg-brand-pink-light bg-brand-black-dark",
                )}
              />
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "relative block px-4 py-2   font-family-poppins font-bold uppercase text-sm tracking-wider transform -rotate-1 border-2 transition-colors duration-200",
                  active
                    ? "text-brand-pink border-black bg-brand-pink-light dark:text-brand-pink dark:border-brand-pink dark:bg-brand-black-dark"
                    : "bg-white dark:bg-brand-pink-dark text-black dark:border-brand-black-dark border-brand-black-dark dark:text-brand-pink-light hover:text-brand-pink",
                )}
              >
                {item.label}
              </Link>
            </div>
          );
        })}
        <form onSubmit={handleSearchSubmit} className="relative mt-2 group">
          <div className="absolute inset-0 bg-brand-pink-light transform rotate-1 border-2 border-black shadow-[3px_3px_0px_#000]" />
          <div className="relative flex items-center bg-white dark:bg-[#1a1a1a] border-2 border-black transform -rotate-1">
            <button type="submit" aria-label={t("searchPlaceholder")} className="ml-3 cursor-pointer">
              <Search
                className="text-black dark:text-brand-pink-light group-focus-within:dark:text-brand-pink group-focus-within:text-brand-pink-dark"
                size={18}
              />
            </button>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-full px-2 py-2 font-poppins uppercase text-xs text-foreground placeholder-brand-pink/60 placeholder:font-semibold dark:placeholder:text-brand-pink-light/20 bg-transparent outline-none"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
