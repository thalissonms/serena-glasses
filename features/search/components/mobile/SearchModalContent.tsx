"use client";
/**
 * Wrapper de transição de modal interceptado para busca mobile.
 */

import type { SearchFilters } from "@features/search/types/search.types";
import PageInterceptTransition from "@shared/navigation/components/mobile/modals/PageInterceptTransition";
import SearchMobileContent from "./SearchMobileContent";

interface Props {
  initialQuery?: string;
  initialFilters?: SearchFilters;
}

export default function SearchModalContent({ initialQuery, initialFilters }: Props) {
  return (
    <PageInterceptTransition>
      <SearchMobileContent initialQuery={initialQuery} initialFilters={initialFilters} />
    </PageInterceptTransition>
  );
}
