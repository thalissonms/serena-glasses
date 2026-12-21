/**
 * Types: shipments — eventos e timeline de rastreamento agrupado no admin.
 *
 * Rompe inversão service -> component centralizando contratos fora de ShipmentsClient.
 *
 * Usado em: shipmentsList.service, ShipmentsClient, ShipmentTimelineRow.
 */

export interface AdminShipmentEvent {
  id: string;
  order_id: string;
  me_status: string;
  message: string | null;
  created_at: string;
  order_number: string;
  user_email: string | null;
}

export interface OrderTimeline {
  order_id: string;
  order_number: string;
  user_email: string | null;
  events: AdminShipmentEvent[];
  last_status: string;
  last_updated: string;
}
