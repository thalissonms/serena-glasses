/**
 * Service: inventoryList — carrega variantes de produto para gestão inline de estoque no admin.
 *
 * Busca variantes com dados do produto vinculado ordenadas do menor para o maior estoque.
 *
 * Usado em: src/app/admin/(app)/inventory/page.tsx.
 */
import type { InventoryVariant } from "@features/admin/components/inventory/InventoryListClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getInventoryVariants(): Promise<InventoryVariant[]> {
  const { data: rawVariants } = await getSupabaseServer()
    .from("product_variants")
    .select(
      "id, product_id, variant_code, color_name, color_hex, in_stock, stock_quantity, products(name, code)",
    )
    .order("stock_quantity", { ascending: true })
    .limit(500);

  return (rawVariants ?? []).map((v) => {
    const prodRaw = v.products as
      | { name: string; code: string | null }
      | { name: string; code: string | null }[]
      | null;
    const product = Array.isArray(prodRaw) ? prodRaw[0] : prodRaw;

    return {
      id: v.id,
      product_id: v.product_id,
      product_name: product?.name ?? "Produto removido",
      product_code: product?.code ?? null,
      variant_code: v.variant_code ?? null,
      color_name: v.color_name,
      color_hex: v.color_hex ?? "#888888",
      stock_quantity: v.stock_quantity ?? 0,
      in_stock: v.in_stock ?? null,
    };
  });
}
