"use client";
/**
 * Hook: useProductVariant — mutations para adicionar e remover variantes de cor do produto.
 *
 * Encapsula chamadas a productVariant.service.
 *
 * Usado em: ProductVariantsTab.
 */
import { useMutation } from "@tanstack/react-query";
import { addVariant, deleteVariant } from "@features/admin/services/product/productVariant.service";
import type { VariantAddData } from "@features/admin/types/product/productVariantAdd.types";

export function useAddVariant(productId: string) {
  return useMutation({
    mutationFn: async (data: VariantAddData) => addVariant(productId, data),
  });
}

export function useDeleteVariant() {
  return useMutation({
    mutationFn: async (variantId: string) => deleteVariant(variantId),
  });
}
