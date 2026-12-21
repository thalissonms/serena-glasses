"use client";
/**
 * Hook: useHomeSections — busca lista administrativa de seções dinâmicas da home.
 *
 * Usa React Query com queryKey ["admin", "home-sections"].
 *
 * Usado em: HomeSectionsListClient.
 */
import { useQuery } from "@tanstack/react-query";
import { getHomeSections } from "@features/admin/services/homeSection.service";

export function useHomeSections() {
  return useQuery({
    queryKey: ["admin", "home-sections"],
    queryFn: getHomeSections,
  });
}
