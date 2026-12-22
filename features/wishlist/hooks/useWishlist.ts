"use client";
/**
 * Hook: useWishlist — consulta e mutação otimista da wishlist via React Query.
 *
 * Suporta listagem leve para dropdown/mobile e listagem completa para os cards Y2K desktop.
 *
 * Usado em: NavActions, WishlistDropdown, WishlistButtonY2K, WishlistPageContent e WishlistMobileContent.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  WishlistFullItem,
  WishlistItem,
  WishlistProductSummary,
  WishlistToggleVariables,
} from "@features/wishlist/types/wishlist.types";
import { getAnonymousId } from "@shared/utils/anonymousId";

export type { WishlistFullItem, WishlistItem, WishlistProductSummary, WishlistToggleVariables };

const KEY = "wishlist";

export function useWishlist() {
  const anonymousId = getAnonymousId();

  return useQuery<WishlistItem[]>({
    queryKey: [KEY, anonymousId],
    queryFn: async () => {
      if (!anonymousId) return [];
      const res = await fetch(`/api/wishlist?anonymous_id=${anonymousId}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!anonymousId,
    staleTime: 30_000,
  });
}

export function useWishlistProducts() {
  const anonymousId = getAnonymousId();

  return useQuery<WishlistFullItem[]>({
    queryKey: [KEY, anonymousId, "full"],
    queryFn: async () => {
      if (!anonymousId) return [];
      const res = await fetch(`/api/wishlist?anonymous_id=${anonymousId}&full=1`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!anonymousId,
    staleTime: 30_000,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const anonymousId = getAnonymousId();
  const queryKey = [KEY, anonymousId];
  const fullQueryKey = [KEY, anonymousId, "full"];

  return useMutation({
    mutationFn: async ({
      productId,
      isWishlisted,
    }: WishlistToggleVariables) => {
      const res = await fetch("/api/wishlist", {
        method: isWishlisted ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anonymous_id: anonymousId, product_id: productId }),
      });
      if (!res.ok) throw new Error("Falha ao atualizar favoritos");
    },
    onMutate: async ({ productId, isWishlisted }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey }),
        queryClient.cancelQueries({ queryKey: fullQueryKey }),
      ]);
      const previous = queryClient.getQueryData<WishlistItem[]>(queryKey);
      const previousFull = queryClient.getQueryData<WishlistFullItem[]>(fullQueryKey);

      queryClient.setQueryData<WishlistItem[]>(queryKey, (old = []) =>
        isWishlisted
          ? old.filter((i) => i.product_id !== productId)
          : [...old, { id: "optimistic", product_id: productId, products: null }],
      );

      if (isWishlisted) {
        queryClient.setQueryData<WishlistFullItem[]>(fullQueryKey, (old = []) =>
          old.filter((i) => i.product_id !== productId),
        );
      }

      return { previous, previousFull };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(queryKey, ctx.previous);
      if (ctx?.previousFull) queryClient.setQueryData(fullQueryKey, ctx.previousFull);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
