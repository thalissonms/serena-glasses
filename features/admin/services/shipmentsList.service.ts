/**
 * Service: getShipmentTimelines — agrupa eventos reais de rastreamento por pedido no admin.
 */
import type {
  AdminShipmentEvent,
  OrderTimeline,
} from "@features/admin/types/order/shipments.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getShipmentTimelines(): Promise<OrderTimeline[]> {
  const { data: events } = await getSupabaseServer()
    .from("order_tracking_events")
    .select("id, order_id, occurred_at, description, location, raw, created_at, orders(order_number, email, me_status)")
    .order("occurred_at", { ascending: false })
    .limit(500);

  const ordersMap = new Map<string, OrderTimeline>();

  for (const rawRow of events ?? []) {
    const orderRaw = rawRow.orders as
      | { order_number: string; email: string | null; me_status: string | null }
      | { order_number: string; email: string | null; me_status: string | null }[]
      | null;
    const order = Array.isArray(orderRaw) ? orderRaw[0] : orderRaw;
    const rawJson = rawRow.raw as { status?: string } | null;
    const status = rawJson?.status ?? order?.me_status ?? "waiting";
    const occurredAt = (rawRow.occurred_at as string | null) ?? (rawRow.created_at as string | null) ?? "";
    const message = rawRow.location
      ? `${rawRow.description} (${rawRow.location})`
      : (rawRow.description as string | null);

    const evt: AdminShipmentEvent = {
      id: rawRow.id,
      order_id: rawRow.order_id,
      me_status: status,
      message,
      created_at: occurredAt,
      order_number: order?.order_number ?? rawRow.order_id,
      user_email: order?.email ?? null,
    };

    if (!ordersMap.has(rawRow.order_id)) {
      ordersMap.set(rawRow.order_id, {
        order_id: rawRow.order_id,
        order_number: evt.order_number,
        user_email: evt.user_email,
        events: [],
        last_status: evt.me_status,
        last_updated: evt.created_at,
      });
    }

    ordersMap.get(rawRow.order_id)!.events.push(evt);
  }

  const timelines: OrderTimeline[] = Array.from(ordersMap.values()).map((t) => {
    const sorted = [...t.events].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const latest = sorted[sorted.length - 1];
    return {
      ...t,
      events: sorted,
      last_status: latest?.me_status ?? "waiting",
      last_updated: latest?.created_at ?? "",
    };
  });

  timelines.sort((a, b) => new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime());
  return timelines;
}
