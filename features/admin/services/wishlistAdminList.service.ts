/**
 * Service: getWishlistAdminRanking — agrega contagem de favoritos por produto no painel admin.
 */
import type { WishlistRow } from "@features/admin/components/wishlist/WishlistListClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getWishlistAdminRanking(): Promise<WishlistRow[]> {
  const supabase = getSupabaseServer();

  const { data: wishlistItems } = await supabase
    .from("wishlist_items")
    .select("product_id, created_at")
    .limit(2000);

  const aggMap: Record<string, { count: number; lastAdded: string }> = {};
  for (const item of wishlistItems ?? []) {
    const pid = item.product_id;
    if (!pid) continue;
    if (!aggMap[pid]) aggMap[pid] = { count: 0, lastAdded: item.created_at ?? "" };
    aggMap[pid].count += 1;
    if (item.created_at && item.created_at > aggMap[pid].lastAdded) {
      aggMap[pid].lastAdded = item.created_at;
    }
  }

  const productIds = Object.keys(aggMap);
  if (productIds.length === 0) return [];

  const { data: products } = await supabase
    .from("products")
    .select("id, name, product_images(url, position)")
    .in("id", productIds);

  return (products ?? [])
    .map((p) => {
      const images = [
        ...((p.product_images as { url: string; position: number | null }[]) ?? []),
      ].sort((a, b) => (a.position ?? 99) - (b.position ?? 99));
      const agg = aggMap[p.id];
      return {
        product_id: p.id,
        product_name: p.name,
        product_thumb: images[0]?.url ?? null,
        total_favorites: agg?.count ?? 0,
        last_added: agg?.lastAdded ?? null,
      };
    })
    .sort((a, b) => b.total_favorites - a.total_favorites);
}
