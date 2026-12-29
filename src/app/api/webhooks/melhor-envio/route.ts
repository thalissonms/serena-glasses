/**
 * Route: POST /api/webhooks/melhor-envio — atualiza postagem, rastreio e entrega de pedidos.
 *
 * Autentica query token via `crypto.timingSafeEqual` (fail-closed em produção) e registra falhas
 * de autenticação, rastreio e processamento em `public.error_logs`.
 *
 * Usado em: Melhor Envio Webhooks (externo).
 */
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { sendOrderShippedEmail } from "@features/emails/services/sendOrderEmail.service";
import {
  markOrderDelivered,
  upsertOrderTrackingEvents,
} from "@features/orders/services/orderLifecycle.service";
import { logSystemError } from "@shared/lib/errorLog";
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
    await logSystemError({
      source: "webhook/melhor-envio",
      eventType: "webhook_error",
      severity: "warn",
      message: "Token inválido ou ausente no webhook Melhor Envio",
      context: { hasTokenParam: request.nextUrl.searchParams.has("token") },
    });
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch (err) {
    await logSystemError({
      source: "webhook/melhor-envio",
      eventType: "webhook_error",
      severity: "warn",
      message: "Falha ao ler corpo do webhook Melhor Envio",
      error: err,
    });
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
      await logSystemError({
        source: "webhook/melhor-envio",
        eventType: "webhook_error",
        severity: "warn",
        message: "Pedido não encontrado para evento do webhook Melhor Envio",
        context: { meOrderId, event },
      });
      return NextResponse.json({ ok: true });
    }

    const now = new Date().toISOString();

    switch (event) {
      case "order.posted": {
        const alreadyPosted = order.me_status === "posted";
        const { error: postErr } = await getSupabaseServer()
          .from("orders")
          .update({
            status: "shipped",
            me_status: "posted",
            shipped_at: now,
            tracking_code: data.tracking ?? null,
            updated_at: now,
          })
          .eq("id", order.id);

        if (postErr) {
          await logSystemError({
            source: "webhook/melhor-envio",
            eventType: "shipping_error",
            severity: "error",
            message: "Falha ao atualizar status de postagem no webhook Melhor Envio",
            error: postErr,
            context: { orderId: order.id, meOrderId, event },
          });
          break;
        }

        if (!alreadyPosted) {
          await sendOrderShippedEmail({
            orderNumber: order.order_number,
            name: order.full_name.split(" ")[0],
            email: order.email,
            trackingCode: data.tracking,
          }).catch(async (err) => {
            console.error("[webhook/me] shipped email error:", err);
            await logSystemError({
              source: "webhook/melhor-envio",
              eventType: "email_error",
              severity: "error",
              message: "Falha ao enviar e-mail de pedido postado",
              error: err,
              context: { orderId: order.id, orderNumber: order.order_number },
            });
          });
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
        const { error: cancelErr } = await getSupabaseServer()
          .from("orders")
          .update({ me_status: "canceled", updated_at: now })
          .eq("id", order.id);

        if (cancelErr) {
          await logSystemError({
            source: "webhook/melhor-envio",
            eventType: "shipping_error",
            severity: "error",
            message: "Falha ao registrar cancelamento de etiqueta no webhook Melhor Envio",
            error: cancelErr,
            context: { orderId: order.id, meOrderId, event },
          });
        }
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
    await logSystemError({
      source: "webhook/melhor-envio",
      eventType: "webhook_error",
      severity: "critical",
      message: "Erro inesperado ao processar webhook Melhor Envio",
      error: err,
    });
    return NextResponse.json({ ok: true });
  }
}
