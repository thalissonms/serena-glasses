/**
 * Hook: useSiteHighlight — query e mutations para o destaque principal da home no admin.
 */
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteSiteHighlight,
  getSiteHighlight,
  updateSiteHighlight,
  uploadSiteHighlightImage,
} from "@features/admin/services/banner/siteHighlight.service";
import type { ApiError } from "@features/admin/types/error/apiError.types";

export function useSiteHighlight() {
  return useQuery({
    queryKey: ["admin", "site-highlight"],
    queryFn: getSiteHighlight,
  });
}

export function useUpdateSiteHighlight() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSiteHighlight,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "site-highlight"] });
    },
  });
}

export function useDeleteSiteHighlight() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSiteHighlight,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "site-highlight"] });
    },
  });
}

export function useUploadSiteHighlightImage() {
  return useMutation<
    { url: string; path: string },
    ApiError,
    { file: File; onProgress?: (percent: number) => void }
  >({
    mutationFn: ({ file, onProgress }) => uploadSiteHighlightImage(file, onProgress),
  });
}
