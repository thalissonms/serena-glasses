"use client";
/**
 * Hook: useProductVideo — mutations para salvar URL ou remover vídeo de produto.
 *
 * Encapsula operações de vídeo em productVideo.service.
 *
 * Usado em: ProductVideoTab.
 */
import { useMutation } from "@tanstack/react-query";
import { deleteVideo, saveVideoUrl } from "@features/admin/services/product/productVideo.service";

export function useSaveVideoUrl(productId: string) {
  return useMutation({
    mutationFn: async (url: string) => saveVideoUrl(productId, url),
  });
}

export function useDeleteVideo(productId: string) {
  return useMutation({
    mutationFn: async () => deleteVideo(productId),
  });
}
