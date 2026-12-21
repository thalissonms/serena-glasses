/**
 * Page: /admin/inventory — monitoramento de variantes com estoque baixo.
 */
import { InventoryListClient } from "@features/admin/components/inventory/InventoryListClient";
import { getLowStockInventory } from "@features/admin/services/inventoryList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2InventoryPage() {
  await requireAdmin("/admin/login");
  const variants = await getLowStockInventory();
  return <InventoryListClient variants={variants} />;
}
