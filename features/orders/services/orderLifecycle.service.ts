/**
 * Service: orderLifecycle — helpers de ciclo de vida de entrega e rastreamento de pedidos.
 *
 * Unifica gravação idempotente de eventos Melhor Envio e disparo de entrega e avaliações.
 *
 * Usado em: api/webhooks/melhor-envio, api/cron/refresh-tracking.
 */
import { sendOrderDeliveredEmail } from "@features/emails/services/sendOrderEmail.service";
import { generateAndSendReviewRequests } from "@features/emails/services/sendReviewRequestEmail.service";
import type { MeTrackingEvent } from "@shared/lib/melhor-envio/types";
import type { Json, TablesUpdate } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function upsertOrderTrackingEvents(
  orderId: string,
  events: MeTrackingEvent[],
): Promise<void> {
  if (events.length === 0) return;

  const { data: existing } = await getSupabaseServer()
    .from("order_tracking_events")
    .select("occurred_at")
    .eq("order_id", orderId);

  const existingTimes = new Set((existing ?? []).map((e) => e.occurred_at));
  const newEvents = events
    .filter((ev) => !existingTimes.has(ev.date))
    .map((ev) => ({
      order_id: orderId,
      occurred_at: ev.date,
      description: ev.description,
      location: ev.location ?? null,
      raw: {
        date: ev.date,
        status: ev.status,
        description: ev.description,
        location: ev.location ?? null,
      } satisfies Json,
    }));

  if (newEvents.length > 0) {
    await getSupabaseServer().from("order_tracking_events").insert(newEvents);
  }
}

interface DeliverOrderParams {
  orderId: string;
  orderNumber: string;
  fullName: string;
  email: string;
  deliveryEmailSentAt: string | null;
  sourceTag: string;
}

export async function markOrderDelivered(params: DeliverOrderParams): Promise<boolean> {
  const now = new Date().toISOString();
  const shouldSendEmail = !params.deliveryEmailSentAt;

  const updateFields: TablesUpdate<"orders"> = {
    status: "delivered",
    me_status: "delivered",
    delivered_at: now,
    updated_at: now,
    ...(shouldSendEmail ? { delivery_email_sent_at: now } : {}),
  };

  const { error } = await getSupabaseServer()
    .from("orders")
    .update(updateFields)
    .eq("id", params.orderId);

  if (error) {
    console.error(`[${params.sourceTag}] markOrderDelivered error:`, error.message);
    return false;
  }

  if (shouldSendEmail) {
    await sendOrderDeliveredEmail({
      orderNumber: params.orderNumber,
      name: params.fullName.split(" ")[0],
      email: params.email,
    }).catch((err) => console.error(`[${params.sourceTag}] delivered email error:`, err));

    await generateAndSendReviewRequests(params.orderId)
      .catch((err) => console.error(`[${params.sourceTag}] review request error:`, err));
  }

  return true;
}
