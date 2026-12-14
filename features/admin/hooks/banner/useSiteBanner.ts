"use client";
/**
 * Hook: useSiteBanner — mutations React Query para criar, atualizar e excluir site_banners.
 *
 * Encapsula chamadas client-side ao serviço siteBanner no painel admin.
 *
 * Usado em: BannerFormClient, BannersListClient.
 */
import { useMutation } from "@tanstack/react-query";
import {
  deleteSiteBanner,
  createSiteBanner,
  updateSiteBanner,
} from "@features/admin/services/banner/siteBanner.service";
import type { ApiError } from "@features/admin/types/error/apiError.types";
import type { SiteBannerCreateInput, SiteBannerPatchInput } from "@features/admin/schemas/siteBanner.schema";

export function useDeleteSiteBanner() {
  return useMutation<void, ApiError, string>({
    mutationFn: deleteSiteBanner,
  });
}

export function useCreateSiteBanner() {
  return useMutation<void, ApiError, SiteBannerCreateInput>({
    mutationFn: createSiteBanner,
  });
}

export function useUpdateSiteBanner() {
  return useMutation<void, ApiError, { id: string; payload: SiteBannerPatchInput }>({
    mutationFn: ({ id, payload }) => updateSiteBanner(id, payload),
  });
}
