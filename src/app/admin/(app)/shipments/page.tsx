/**
 * Page: /admin/shipments — painel de envios Melhor Envio e códigos de rastreio.
 *
 * Carrega todos os pedidos com etiqueta ME ou rastreio manual, incluindo aqueles sem eventos ainda.
 *
 * Usado em: Sidebar → Vendas → Envios & Rastreio.
 */
import { ShipmentsClient } from "@features/admin/components/shipments/ShipmentsClient";
import { getShipmentTimelines } from "@features/admin/services/shipmentsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2ShipmentsPage() {
  await requireAdmin("/admin/login");
  const shipments = await getShipmentTimelines();
  return <ShipmentsClient timelines={shipments} />;
}
