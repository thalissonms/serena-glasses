/**
 * Serviço de verificação de disponibilidade de estoque considerando reservas ativas.
 * Agrega quantidades por `variantId` antes de comparar com `stock_quantity - reserved`.
 */
import { STOCK_RESERVING_STATUSES } from "@features/orders/consts/orders.const";
import type { DbVariant } from "@features/products/services/productMappers";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface StockShortageItem {
  variantId: string;
  productName: string;
  colorName: string;
  requested: number;
  available: number;
}

interface CheckItem {
  variantId: string;
  quantity: number;
  productName?: string;
}

export async function checkStockAvailability(
  items: CheckItem[],
): Promise<StockShortageItem[]> {
  if (items.length === 0) return [];

  const requestedByVariant = new Map<string, { quantity: number; productName?: string }>();
  for (const item of items) {
    const existing = requestedByVariant.get(item.variantId);
    requestedByVariant.set(item.variantId, {
      quantity: (existing?.quantity ?? 0) + item.quantity,
      productName: existing?.productName ?? item.productName,
    });
  }

  const variantIds = Array.from(requestedByVariant.keys());

  const [{ data: variantsData }, { data: itemsData }] = await Promise.all([
    getSupabaseServer()
      .from("product_variants")
      .select("id, color_name, stock_quantity, in_stock, product_id, products(name)")
      .in("id", variantIds),
    getSupabaseServer()
      .from("order_items")
      .select("variant_id, quantity, orders!inner(status)")
      .in("variant_id", variantIds)
      .in("orders.status", [...STOCK_RESERVING_STATUSES]),
  ]);

  const reservedByVariant = new Map<string, number>();
  for (const row of (itemsData ?? []) as { variant_id: string; quantity: number }[]) {
    reservedByVariant.set(
      row.variant_id,
      (reservedByVariant.get(row.variant_id) ?? 0) + (row.quantity ?? 0),
    );
  }

  type StockCheckVariantRow = Pick<
    DbVariant,
    "id" | "color_name" | "stock_quantity" | "in_stock"
  > & {
    products: { name: string } | { name: string }[] | null;
  };
  const variantMap = new Map<string, StockCheckVariantRow>();
  for (const v of (variantsData ?? []) as StockCheckVariantRow[]) variantMap.set(v.id, v);

  const shortages: StockShortageItem[] = [];

  for (const [variantId, req] of requestedByVariant) {
    const v = variantMap.get(variantId);
    if (!v) {
      shortages.push({
        variantId,
        productName: req.productName ?? "Produto",
        colorName: "—",
        requested: req.quantity,
        available: 0,
      });
      continue;
    }

    const reserved = reservedByVariant.get(v.id) ?? 0;
    const available = Math.max(0, v.stock_quantity - reserved);
    const productName = Array.isArray(v.products) ? v.products[0]?.name : v.products?.name;

    if (!v.in_stock || req.quantity > available) {
      shortages.push({
        variantId: v.id,
        productName: productName ?? req.productName ?? "Produto",
        colorName: v.color_name,
        requested: req.quantity,
        available: v.in_stock ? available : 0,
      });
    }
  }

  return shortages;
}
