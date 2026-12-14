/**
 * Page: /admin/wishlist — ranking de produtos mais favoritados pelos visitantes.
 */
import { WishlistListClient } from "@features/admin/components/wishlist/WishlistListClient";
import { getWishlistAdminRanking } from "@features/admin/services/wishlistAdminList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2WishlistPage() {
  await requireAdmin("/admin/login");
  const items = await getWishlistAdminRanking();
  return <WishlistListClient items={items} />;
}
