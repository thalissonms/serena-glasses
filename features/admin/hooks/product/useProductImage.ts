"use client";
/**
 * Hook: useProductImage — mutations de upload, exclusão, alt e reordenação de imagens.
 *
 * Encapsula chamadas a productImage.service para a aba de mídia do produto.
 *
 * Usado em: ProductImagesTab.
 */
import { useMutation } from "@tanstack/react-query";
import {
  deleteImage,
  patchImageAlt,
  reorderImages,
  uploadImage,
} from "@features/admin/services/product/productImage.service";

export function useUploadImage(productId: string) {
  return useMutation({
    mutationFn: async (file: File) => uploadImage(productId, file),
  });
}

export function useDeleteImage(productId: string) {
  return useMutation({
    mutationFn: async (imageId: string) => deleteImage(productId, imageId),
  });
}

export function usePatchImageAlt(productId: string) {
  return useMutation({
    mutationFn: async ({ imageId, alt }: { imageId: string; alt: string | null }) =>
      patchImageAlt(productId, imageId, alt),
  });
}

export function useReorderImages(productId: string) {
  return useMutation({
    mutationFn: async (images: { id: string; position: number }[]) =>
      reorderImages(productId, images),
  });
}
