/**
 * Page: /admin/shipments — timeline de eventos de rastreamento Melhor Envio por pedido.
 */
import { ShipmentsClient } from "@features/admin/components/shipments/ShipmentsClient";
import { getShipmentTimelines } from "@features/admin/services/shipmentsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2ShipmentsPage() {
  await requireAdmin("/admin/login");
  const timelines = await getShipmentTimelines();
  return <ShipmentsClient timelines={timelines} />;
}
