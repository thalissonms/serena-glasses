"use client";
/**
 * Hook: useProducts — lista produtos do catálogo administrativo via /api/admin/products.
 *
 * Utilizado para seleção manual de produtos em modais e seções dinâmicas.
 *
 * Usado em: ManualProductsModal.
 */
import { useQuery } from "@tanstack/react-query";
import type { ProductType } from "@features/admin/types/product/products.types";

async function fetchProducts() {
  const res = await fetch("/api/admin/products");
  if (!res.ok) throw new Error("Falha ao buscar produtos");
  return res.json() as Promise<ProductType[]>;
}

export function useProducts() {
  return useQuery({
    queryKey: ["admin", "products"],
    queryFn: fetchProducts,
  });
}
