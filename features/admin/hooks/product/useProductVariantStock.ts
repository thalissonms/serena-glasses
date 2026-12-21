"use client";
/**
 * Hook: useProductVariantStock — mutations de quantidade em estoque e toggle de disponibilidade.
 *
 * Encapsula atualização de stock_quantity e in_stock via productVariantStock.service.
 *
 * Usado em: ProductVariantCard.
 */
import { useMutation } from "@tanstack/react-query";
import {
  toggleProductVariantInStock,
  updateProductVariantStock,
} from "@features/admin/services/product/productVariantStock.service";

export const useUpdateVariantStock = (variantId: string) => {
  return useMutation({
    mutationFn: async (qty: number) => updateProductVariantStock(variantId, qty),
  });
};

export const useToggleInVariantStock = (variantId: string) => {
  return useMutation({
    mutationFn: async (next: boolean) => toggleProductVariantInStock(variantId, next),
  });
};
