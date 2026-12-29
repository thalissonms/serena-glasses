/**
 * Endpoint `POST /api/admin/orders/[id]/tracking/sync` — sincroniza rastreio de um pedido no Melhor Envio.
 *
 * Reutiliza o mesmo fluxo do cron refresh-tracking para gravar eventos e marcar entrega com e-mail idempotente.
 *
 * Usado em: features/admin/components/shipments/ShipmentTimelineRow.tsx.
 */
import { NextResponse } from "next/server";
import {
  markOrderDelivered,
  upsertOrderTrackingEvents,
} from "@features/orders/services/orderLifecycle.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { logSystemError } from "@shared/lib/errorLog";
import { meRequest } from "@shared/lib/melhor-envio/client";
import type { MeTrackingResponse } from "@shared/lib/melhor-envio/types";
import type { TablesUpdate } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const POST = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  const { data: order, error: fetchErr } = await supabase
    .from("orders")
    .select(
      "id, order_number, full_name, email, status, me_order_id, me_status, tracking_code, delivery_email_sent_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) {
    console.error("[admin/orders/tracking/sync] fetch error:", fetchErr.message);
    await logSystemError({
      source: "admin/orders/tracking/sync",
      message: fetchErr.message,
      error: fetchErr,
      context: { orderId: id, stage: "fetch" },
      eventType: "system",
    });
    return NextResponse.json({ error: "Erro ao consultar pedido" }, { status: 500 });
  }
  if (!order) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }
  if (!order.me_order_id) {
    return NextResponse.json(
      { error: "Pedido não possui etiqueta do Melhor Envio para sincronizar" },
      { status: 422 },
    );
  }

  let trackingMap: Record<string, MeTrackingResponse>;
  try {
    trackingMap = await meRequest<Record<string, MeTrackingResponse>>(
      "POST",
      "/api/v2/me/shipment/tracking",
      { orders: [order.me_order_id] },
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[admin/orders/tracking/sync] ME error:", msg);
    return NextResponse.json({ error: "Falha ao consultar rastreio no Melhor Envio" }, { status: 502 });
  }

  const tracking = trackingMap[order.me_order_id];
  if (!tracking) {
    return NextResponse.json({
      ok: true,
      synced: false,
      events_count: 0,
      message: "Melhor Envio ainda não retornou eventos para este pedido.",
    });
  }

  const events = tracking.events ?? [];
  if (events.length > 0) {
    await upsertOrderTrackingEvents(order.id, events);
  }

  const orderPatch: TablesUpdate<"orders"> = {};
  if (tracking.tracking && tracking.tracking !== order.tracking_code) {
    orderPatch.tracking_code = tracking.tracking;
  }
  if (tracking.status && tracking.status !== order.me_status && tracking.status !== "delivered") {
    orderPatch.me_status = tracking.status;
  }
  if (Object.keys(orderPatch).length > 0) {
    orderPatch.updated_at = new Date().toISOString();
    await supabase.from("orders").update(orderPatch).eq("id", order.id);
  }

  if (tracking.status === "delivered") {
    await markOrderDelivered({
      orderId: order.id,
      orderNumber: order.order_number,
      fullName: order.full_name,
      email: order.email,
      deliveryEmailSentAt: order.delivery_email_sent_at,
      sourceTag: "admin/tracking-sync",
    });
  }

  return NextResponse.json({
    ok: true,
    synced: true,
    me_status: tracking.status ?? order.me_status,
    tracking_code: tracking.tracking ?? order.tracking_code,
    events_count: events.length,
    delivered: tracking.status === "delivered",
  });
});
