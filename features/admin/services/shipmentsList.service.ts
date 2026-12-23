/**
 * Service: getShipmentTimelines — lista todos os pedidos com etiqueta ME ou código de rastreio.
 *
 * Inclui pedidos ainda sem eventos em order_tracking_events para permitir sincronização manual.
 *
 * Usado em: src/app/admin/(app)/shipments/page.tsx.
 */
import type { AdminShipmentEvent } from "@features/admin/types/order/shipments.types";
import type { ShipmentRow } from "@features/admin/types/sales.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const SHIPMENTS_LIMIT = 200;
const CHUNK_SIZE = 100;

export async function getShipmentTimelines(): Promise<ShipmentRow[]> {
  const supabase = getSupabaseServer();

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, order_number, full_name, email, status, me_order_id, me_status, tracking_code, tracking_carrier, shipping_service_name, created_at, updated_at",
    )
    .or("me_order_id.not.is.null,tracking_code.not.is.null")
    .order("updated_at", { ascending: false })
    .limit(SHIPMENTS_LIMIT);

  if (!orders || orders.length === 0) return [];

  const orderMap = new Map(orders.map((o) => [o.id, o]));
  const eventsByOrder = new Map<string, AdminShipmentEvent[]>();

  for (let i = 0; i < orders.length; i += CHUNK_SIZE) {
    const chunkIds = orders.slice(i, i + CHUNK_SIZE).map((o) => o.id);
    const { data: eventRows } = await supabase
      .from("order_tracking_events")
      .select("id, order_id, occurred_at, description, location, raw, created_at")
      .in("order_id", chunkIds)
      .order("occurred_at", { ascending: true })
      .limit(1000);

    for (const row of eventRows ?? []) {
      const order = orderMap.get(row.order_id);
      if (!order) continue;
      const rawJson = row.raw as { status?: string } | null;
      const status = rawJson?.status ?? order.me_status ?? "waiting";
      const occurredAt = row.occurred_at ?? row.created_at ?? "";
      const message = row.location ? `${row.description} (${row.location})` : row.description;

      const list = eventsByOrder.get(row.order_id) ?? [];
      list.push({
        id: row.id,
        order_id: row.order_id,
        me_status: status,
        message,
        created_at: occurredAt,
        order_number: order.order_number,
        user_email: order.email ?? null,
      });
      eventsByOrder.set(row.order_id, list);
    }
  }

  const rows: ShipmentRow[] = orders.map((order) => {
    const events = eventsByOrder.get(order.id) ?? [];
    const latest = events[events.length - 1];
    const fallbackStatus = order.status === "delivered" ? "delivered" : (order.me_status ?? "waiting");
    const lastUpdated = latest?.created_at || order.updated_at || order.created_at || "";

    return {
      order_id: order.id,
      order_number: order.order_number,
      full_name: order.full_name,
      user_email: order.email ?? null,
      order_status: order.status,
      me_order_id: order.me_order_id ?? null,
      me_status: order.me_status ?? null,
      tracking_code: order.tracking_code ?? null,
      tracking_carrier: order.tracking_carrier ?? null,
      shipping_service_name: order.shipping_service_name ?? null,
      events,
      events_count: events.length,
      last_status: latest?.me_status ?? fallbackStatus,
      last_updated: lastUpdated,
    };
  });

  rows.sort((a, b) => {
    const ta = a.last_updated ? new Date(a.last_updated).getTime() : 0;
    const tb = b.last_updated ? new Date(b.last_updated).getTime() : 0;
    return tb - ta;
  });

  return rows;
}
