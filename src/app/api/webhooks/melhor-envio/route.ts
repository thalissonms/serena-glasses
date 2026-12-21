/**
 * Webhook `POST /api/webhooks/melhor-envio` — atualiza postagem, rastreio e entrega de pedidos.
 * Autentica query token via `crypto.timingSafeEqual` com hash SHA-256 (fail-closed em produção).
 */
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { sendOrderShippedEmail } from "@features/emails/services/sendOrderEmail.service";
import {
  markOrderDelivered,
  upsertOrderTrackingEvents,
} from "@features/orders/services/orderLifecycle.service";
import { meWebhookPayloadSchema } from "@shared/lib/melhor-envio/melhorEnvio.schema";
import { getSupabaseServer } from "@shared/lib/supabase/server";

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function verifyToken(request: NextRequest): boolean {
  const secret = process.env.MELHOR_ENVIO_WEBHOOK_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!token) return false;
  return crypto.timingSafeEqual(sha256(token), sha256(secret));
}

export async function POST(request: NextRequest) {
  if (!verifyToken(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: true });
  }

  try {
    const parsedWebhook = meWebhookPayloadSchema.safeParse(JSON.parse(rawBody));
    if (!parsedWebhook.success) return NextResponse.json({ ok: true });
    const { event, data } = parsedWebhook.data;
    const meOrderId = data.id;

    const { data: order } = await getSupabaseServer()
      .from("orders")
      .select("id, order_number, full_name, email, me_status, delivery_email_sent_at")
      .eq("me_order_id", meOrderId)
      .maybeSingle();

    if (!order) {
      console.error("[webhook/me] order not found for me_order_id:", meOrderId);
      return NextResponse.json({ ok: true });
    }

    const now = new Date().toISOString();

    switch (event) {
      case "order.posted": {
        const alreadyPosted = order.me_status === "posted";
        await getSupabaseServer()
          .from("orders")
          .update({
            status: "shipped",
            me_status: "posted",
            shipped_at: now,
            tracking_code: data.tracking ?? null,
            updated_at: now,
          })
          .eq("id", order.id);

        if (!alreadyPosted) {
          await sendOrderShippedEmail({
            orderNumber: order.order_number,
            name: order.full_name.split(" ")[0],
            email: order.email,
            trackingCode: data.tracking,
          }).catch((err) => console.error("[webhook/me] shipped email error:", err));
        }
        break;
      }

      case "order.delivered": {
        await markOrderDelivered({
          orderId: order.id,
          orderNumber: order.order_number,
          fullName: order.full_name,
          email: order.email,
          deliveryEmailSentAt: order.delivery_email_sent_at,
          sourceTag: "webhook/me",
        });
        break;
      }

      case "order.canceled": {
        await getSupabaseServer()
          .from("orders")
          .update({ me_status: "canceled", updated_at: now })
          .eq("id", order.id);
        break;
      }

      case "tracking.updated": {
        await upsertOrderTrackingEvents(order.id, data.events ?? []);
        break;
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[webhook/me] error:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ ok: true });
  }
}
