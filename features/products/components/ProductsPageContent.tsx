"use client";
/**
 * Component: ProductsPageContent — listagem desktop de produtos com filtros e ordenação Y2K.
 *
 * Renderiza título, chips de subcategoria/ordenação, grade de ProductCardY2K e estado vazio
 * em Y2KPanel; o modal rápido é montado globalmente em StorefrontOverlays.
 *
 * Usado em: src/app/(app)/(mobile)/products/page.tsx.
 */
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { TFunction } from "i18next";
import { Clock, SearchX, Sparkles, Star, TrendingDown, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCategories } from "@features/categories/hooks/useCategories";
import type { SubcategoryRow } from "@features/categories/types/category.types";
import type { CategoryRef, Product } from "@features/products/types/product.types";
import PageTitle from "@shared/components/ui/PageTitle";
import { Pill, PillY2K } from "@shared/components/ui/Pills";
import Y2KBadge from "@shared/components/ui/Y2KBadge";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { pickLocale } from "@shared/utils/pickLocale";
import useFilterProducts from "../hooks/useFilterProducts";
import type { ListingParams } from "../types/productsFindParams.types";
import ProductCardY2K from "./ProductCardY2K";

function getTitle(
  params: ListingParams,
  categories: CategoryRef[] | undefined,
  language: string,
  t: TFunction<"products">,
): string {
  if (params.category) {
    const current = categories?.find((c) => c.slug === params.category);
    if (current) return pickLocale(current, language);
  }
  if (params.outlet === "true") return t("listing.titleOutlet");
  if (params.sale === "true") return t("listing.titleSale");
  return t("listing.title");
}

interface ProductsPageContentProps {
  products: Product[];
  params: ListingParams;
}

const SORT_OPTIONS = [
  { value: "", labelKey: "listing.sortFeatured", Icon: Sparkles },
  { value: "newest", labelKey: "listing.sortNewest", Icon: Clock },
  { value: "price-asc", labelKey: "listing.sortPriceAsc", Icon: TrendingUp },
  {
    value: "price-desc",
    labelKey: "listing.sortPriceDesc",
    Icon: TrendingDown,
  },
  { value: "rating", labelKey: "listing.sortRating", Icon: Star },
] as const;

export function ProductsPageContent({
  products,
  params,
}: ProductsPageContentProps) {
  const { t, i18n } = useTranslation("products");
  const router = useRouter();
  const { data: categories } = useCategories();
  const { buildUrl } = useFilterProducts();

  function setFilter(updates: Partial<ListingParams>) {
    const next = { ...params, ...updates };
    router.push(buildUrl(next));
  }

  const title = useMemo(
    () => getTitle(params, categories, i18n.language, t),
    [params, categories, i18n.language, t],
  );

  const subcategories = useMemo<SubcategoryRow[]>(() => {
    if (!params.category) return [];
    const cat = categories?.find((c) => c.slug === params.category);
    return cat?.subcategories ?? [];
  }, [categories, params.category]);

  const hasFilters = subcategories.length > 0;

  return (
    <div className="bg-grid min-h-screen w-full bg-brand-light-surface-0 py-12 pb-20 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <div className="max-w-8xl mx-auto px-4 sm:px-8 lg:px-20">
        <div className="mb-8 flex w-full items-center justify-between">
          <PageTitle title={title} />
          {hasFilters && (
            <div className="flex flex-col items-center">
              <Y2KBadge text={t("listing.collectionBadge")} />
              <div className="z-3 flex gap-3 p-3">
                <PillY2K
                  active={!params.subcategory}
                  onClick={() => setFilter({ subcategory: undefined })}
                >
                  {t("listing.filterAll")}
                </PillY2K>
                {subcategories.map((sub) => (
                  <PillY2K
                    key={sub.id}
                    active={params.subcategory === sub.slug}
                    onClick={() => setFilter({ subcategory: sub.slug })}
                  >
                    {pickLocale(sub, i18n.language)}
                  </PillY2K>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-20 mb-4 flex flex-col gap-2">
          <div className="flex justify-center gap-2">
            {SORT_OPTIONS.map(({ value, labelKey, Icon }) => {
              const active = (params.sort ?? "") === value;
              return (
                <Pill
                  key={value}
                  active={active}
                  onClick={() => setFilter({ sort: value || undefined })}
                >
                  <Icon size={12} strokeWidth={2.5} />
                  {t(labelKey)}
                </Pill>
              );
            })}
          </div>
          <div className="flex justify-center">
            <p className="font-poppins text-sm text-brand-black/60 dark:text-brand-white/40">
              {t("listing.resultCount", { count: products.length })}
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <Y2KPanel className="mx-auto max-w-lg">
            <Y2KPanelHeader
              left={
                <span className={Y2K_PANEL_TITLE_CLASS}>
                  {title}
                </span>
              }
            />
            <div className="flex flex-col items-center px-8 py-14 text-center">
              <SearchX
                size={44}
                strokeWidth={1.75}
                className="mb-4 text-brand-pink dark:text-brand-pink-light"
                aria-hidden="true"
              />
              <p className="mb-2 font-poppins text-xl font-black text-brand-black uppercase dark:text-brand-white">
                {t("listing.noResults")}
              </p>
              <p className="mb-6 font-inter text-sm text-brand-black/65 dark:text-brand-white/70">
                {t("listing.noResultsDesc")}
              </p>
              <Y2KButton variant="primary" size="lg" onClick={() => router.push("/products")}>
                {t("listing.filterAll")} →
              </Y2KButton>
            </div>
          </Y2KPanel>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,400px))] justify-center gap-6">
            {products.map((product, i) => (
              <ProductCardY2K key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
