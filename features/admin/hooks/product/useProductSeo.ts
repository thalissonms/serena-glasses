"use client";
/**
 * Hook: useProductSeo — mutation para salvar título, descrição e keywords SEO de produto.
 *
 * Delega requisição PATCH ao productSeo.service.
 *
 * Usado em: ProductSeoTab.
 */
import { useMutation } from "@tanstack/react-query";
import { type SeoPayload, updateSeo } from "@features/admin/services/product/productSeo.service";

export function useUpdateSeo(productId: string) {
  return useMutation({
    mutationFn: async (payload: SeoPayload) => updateSeo(productId, payload),
  });
}
