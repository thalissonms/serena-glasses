/**
 * Cron `/api/cron/refresh-tracking` — sincroniza eventos de rastreio e entrega no Melhor Envio.
 * Dispara e-mail de entrega e convite de avaliação quando detecta `delivered`.
 */
import { NextRequest, NextResponse } from "next/server";
import {
  markOrderDelivered,
  upsertOrderTrackingEvents,
} from "@features/orders/services/orderLifecycle.service";
import { verifyCronRequest } from "@shared/lib/auth/cron";
import { meRequest } from "@shared/lib/melhor-envio/client";
import type { MeTrackingResponse } from "@shared/lib/melhor-envio/types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const BATCH_SIZE = 50;

export async function GET(request: NextRequest) {
  const denied = verifyCronRequest(request);
  if (denied) return denied;

  const { data: eligible, error } = await getSupabaseServer()
    .from("orders")
    .select("id, order_number, full_name, email, me_order_id, delivery_email_sent_at")
    .eq("status", "shipped")
    .not("me_order_id", "is", null)
    .limit(BATCH_SIZE);

  if (error) {
    console.error("[cron/refresh-tracking] fetch error:", error.message);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  if (!eligible || eligible.length === 0) {
    return NextResponse.json({ processed: 0 });
  }

  const meOrderIds = eligible.map((o) => o.me_order_id as string);

  let trackingMap: Record<string, MeTrackingResponse>;
  try {
    trackingMap = await meRequest<Record<string, MeTrackingResponse>>(
      "POST",
      "/api/v2/me/shipment/tracking",
      { orders: meOrderIds },
    );
  } catch (err) {
    console.error("[cron/refresh-tracking] ME error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "ME request failed" }, { status: 502 });
  }

  let processed = 0;

  for (const order of eligible) {
    const tracking = trackingMap[order.me_order_id as string];
    if (!tracking) continue;

    if (tracking.events?.length) {
      await upsertOrderTrackingEvents(order.id, tracking.events);
    }

    if (tracking.status === "delivered") {
      await markOrderDelivered({
        orderId: order.id,
        orderNumber: order.order_number,
        fullName: order.full_name,
        email: order.email,
        deliveryEmailSentAt: order.delivery_email_sent_at,
        sourceTag: "cron/refresh-tracking",
      });
    }

    processed++;
  }

  return NextResponse.json({ processed });
}
