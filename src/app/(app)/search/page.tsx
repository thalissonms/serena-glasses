/**
 * Page: /search — página pública de busca desktop e mobile com normalização de searchParams.
 *
 * Normaliza query strings únicas ou repetidas antes da consulta no catálogo.
 *
 * Usado em: navegação de busca do storefront.
 */
export const dynamic = "force-dynamic";

import { SearchPageContent } from "@features/search/components/SearchPageContent";
import SearchModalContent from "@features/search/components/mobile/SearchModalContent";
import { searchProducts } from "@features/search/services/searchProducts.service";
import { ResponsiveView } from "@shared/components/ResponsiveView";
import { firstSearchParam } from "@shared/utils/searchParams";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (firstSearchParam(sp.q) ?? "").slice(0, 100);
  const subcategory = firstSearchParam(sp.subcategory);
  const shape = firstSearchParam(sp.shape);
  const color = firstSearchParam(sp.color);
  const initialFilters = { subcategory, shape, color };
  const trimmedQ = q.trim();
  const hasSearch = trimmedQ.length >= 2 || Boolean(subcategory || shape || color);
  const results = hasSearch ? await searchProducts({ q: trimmedQ, subcategory, shape, color }) : [];

  return (
    <ResponsiveView
      desktop={
        <SearchPageContent
          query={q}
          initialResults={results}
          initialFilters={initialFilters}
        />
      }
      mobile={<SearchModalContent initialQuery={q} initialFilters={initialFilters} />}
    />
  );
}
