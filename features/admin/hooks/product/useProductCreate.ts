"use client";
/**
 * Hook: useProductCreate — mutation para criação transacional de produto no admin.
 *
 * Mapeia os dados do formulário em payloads POST + PATCH e chama productCreate.service.
 *
 * Usado em: ProductCreateForm.
 */
import { useMutation } from "@tanstack/react-query";
import { createProduct } from "@features/admin/services/product/productCreate.service";
import { mapProductCreateFormDataToPayload } from "@features/admin/mappers/productCreate.mapper";
import type { ProductCreateFormData } from "@features/admin/types/product/productCreateFormData.types";

export function useProductCreate() {
  return useMutation({
    mutationFn: async (data: ProductCreateFormData) => {
      const payloads = mapProductCreateFormDataToPayload(data);
      return createProduct(payloads);
    },
  });
}
