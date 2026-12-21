"use client";
/**
 * Hook: useProductUpdate — mutation de atualização dos detalhes do produto no admin.
 *
 * Mapeia o formulário para payload da API e envia via productDetails.service.
 *
 * Usado em: ProductDetailsTab.
 */
import { useMutation } from "@tanstack/react-query";
import { mapProductDetailsPayload } from "@features/admin/mappers/productDetails.mapper";
import type { ProductDetailsFormData } from "@features/admin/types/product/productDetailsFormData.types";
import { updateProduct } from "@features/admin/services/product/productDetails.service";

export function useUpdateProduct(productId: string) {
  return useMutation({
    mutationFn: async (formData: ProductDetailsFormData) => {
      const payload = mapProductDetailsPayload(formData);
      return updateProduct(productId, payload);
    },
  });
}
