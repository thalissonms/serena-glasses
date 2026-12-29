/**
 * Page: /admin/inventory — gestão inline de estoque e disponibilidade das variantes.
 *
 * Server Component fino: autentica admin, busca variantes e delega ao client component.
 *
 * Usado em: rota /admin/inventory.
 */
import { InventoryListClient } from "@features/admin/components/inventory/InventoryListClient";
import { getInventoryVariants } from "@features/admin/services/inventoryList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2InventoryPage() {
  await requireAdmin("/admin/login");
  const variants = await getInventoryVariants();
  return <InventoryListClient variants={variants} />;
}
