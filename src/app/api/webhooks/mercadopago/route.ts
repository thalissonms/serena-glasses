/**
 * Route: POST /api/webhooks/mercadopago — reconcilia notificações de pagamento Mercado Pago.
 *
 * Valida assinatura HMAC, confere valor/moeda antes de aprovar pedido, garante idempotência e
 * registra falhas operacionais sanitizadas em `public.error_logs`.
 *
 * Usado em: Mercado Pago Webhooks (externo).
 */
import { NextRequest, NextResponse } from "next/server";
import { insertCouponUsageIfNeeded } from "@features/checkout/services/checkoutShared";
import { sendOrderConfirmationEmail } from "@features/emails/services/sendOrderEmail.service";
import { logSystemError } from "@shared/lib/errorLog";
import { getMpPayment } from "@shared/lib/mercadopago/server";
import { verifyMpSignature } from "@shared/lib/mercadopago/webhook";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

interface MpPaymentShape {
  status?: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
  currency_id?: string;
}

export async function POST(request: NextRequest) {
  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch (err) {
    await logSystemError({
      source: "webhook/mercadopago",
      eventType: "webhook_error",
      severity: "warn",
      message: "Falha ao ler corpo da requisição do webhook Mercado Pago",
      error: err,
    });
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!verifyMpSignature(request, rawBody)) {
    await logSystemError({
      source: "webhook/mercadopago",
      eventType: "webhook_error",
      severity: "warn",
      message: "Assinatura HMAC inválida no webhook Mercado Pago",
      context: {
        hasSignatureHeader: Boolean(request.headers.get("x-signature")),
        hasRequestIdHeader: Boolean(request.headers.get("x-request-id")),
      },
    });
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const body = JSON.parse(rawBody) as { type?: string; data?: { id?: string | number } };
    if (body.type !== "payment") return NextResponse.json({ ok: true });

    const paymentId = body.data?.id;
    if (!paymentId) return NextResponse.json({ ok: true });

    const payment = (await getMpPayment().get({ id: paymentId })) as MpPaymentShape;
    const orderId = payment.external_reference;
    if (!orderId || !dbIdSchema.safeParse(orderId).success) {
      return NextResponse.json({ ok: true });
    }

    const mpStatus = payment.status;

    if (mpStatus === "approved") {
      const { data: order } = await getSupabaseServer()
        .from("orders")
        .select("id, status, order_number, full_name, email, coupon_code, discount, total, mp_payment_id")
        .eq("id", orderId)
        .single();

      if (!order || order.status === "paid") return NextResponse.json({ ok: true });

      if (order.status === "cancelled") {
        console.error("[webhook/mp] late approval on cancelled order", { orderId, paymentId });
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "critical",
          message: "Aprovação tardia recebida para pedido já cancelado",
          context: { orderId, paymentId: String(paymentId), orderStatus: order.status },
        });
        return NextResponse.json({ ok: true });
      }

      const rawAmount = Number(payment.transaction_amount);
      const paidCents = Math.round(rawAmount * 100);
      const currencyOk = payment.currency_id === "BRL";
      if (!currencyOk || !Number.isFinite(rawAmount) || paidCents <= 0 || Math.abs(paidCents - order.total) > 1) {
        console.error("[webhook/mp] amount/currency mismatch", {
          orderId,
          paymentId,
          paidCents,
          expectedTotal: order.total,
          currency: payment.currency_id,
        });
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "critical",
          message: "Divergência de valor ou moeda no webhook Mercado Pago",
          context: {
            orderId,
            paymentId: String(paymentId),
            paidCents,
            expectedTotal: order.total,
            currency: payment.currency_id ?? null,
          },
        });
        return NextResponse.json({ ok: true });
      }

      const { error: updateErr } = await getSupabaseServer()
        .from("orders")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          mp_payment_id: String(paymentId),
        })
        .eq("id", orderId);

      if (updateErr) {
        console.error("[webhook/mp] order update error:", updateErr.message);
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "critical",
          message: "Falha ao atualizar pedido como pago no webhook Mercado Pago",
          error: updateErr,
          context: { orderId, paymentId: String(paymentId), stage: "approved" },
        });
        return NextResponse.json({ ok: false }, { status: 500 });
      }

      if (order.coupon_code) {
        const { data: coupon } = await getSupabaseServer()
          .from("coupons")
          .select("id")
          .eq("code", order.coupon_code)
          .maybeSingle();

        if (coupon) {
          await insertCouponUsageIfNeeded(orderId, coupon.id, order.email, order.discount ?? 0);
        }
      }

      await sendOrderConfirmationEmail({
        orderNumber: order.order_number,
        name: order.full_name.split(" ")[0],
        email: order.email,
        orderId,
      }).catch(async (err) => {
        console.error("[webhook/mp] email error:", err);
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "email_error",
          severity: "error",
          message: "Falha ao disparar e-mail de confirmação pós-pagamento",
          error: err,
          context: { orderId, orderNumber: order.order_number },
        });
      });

      return NextResponse.json({ ok: true });
    }

    if (mpStatus === "rejected") {
      const { error: rejErr } = await getSupabaseServer()
        .from("orders")
        .update({
          status: "payment_failed",
          mp_payment_id: String(paymentId),
          payment_error: {
            status_detail: payment.status_detail ?? "cc_rejected_other_reason",
            mp_status: mpStatus,
          },
        })
        .eq("id", orderId)
        .in("status", ["pending", "payment_failed"]);

      if (rejErr) {
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "error",
          message: "Falha ao registrar pagamento rejeitado no webhook Mercado Pago",
          error: rejErr,
          context: { orderId, paymentId: String(paymentId), stage: "rejected" },
        });
        return NextResponse.json({ ok: false }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (mpStatus === "cancelled") {
      const { error: cancelErr } = await getSupabaseServer()
        .from("orders")
        .update({ status: "cancelled", mp_payment_id: String(paymentId), cancelled_at: new Date().toISOString() })
        .eq("id", orderId)
        .in("status", ["pending", "payment_failed"]);

      if (cancelErr) {
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "error",
          message: "Falha ao registrar cancelamento no webhook Mercado Pago",
          error: cancelErr,
          context: { orderId, paymentId: String(paymentId), stage: "cancelled" },
        });
        return NextResponse.json({ ok: false }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (mpStatus === "refunded" || mpStatus === "charged_back") {
      const { error: refErr } = await getSupabaseServer()
        .from("orders")
        .update({ status: "refunded", mp_payment_id: String(paymentId) })
        .eq("id", orderId)
        .eq("mp_payment_id", String(paymentId))
        .in("status", ["paid", "shipped", "delivered"]);

      if (refErr) {
        await logSystemError({
          source: "webhook/mercadopago",
          eventType: "payment_error",
          severity: "critical",
          message: "Falha ao registrar reembolso/chargeback no webhook Mercado Pago",
          error: refErr,
          context: { orderId, paymentId: String(paymentId), stage: mpStatus },
        });
        return NextResponse.json({ ok: false }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[webhook/mp] error:", err instanceof Error ? err.message : String(err));
    await logSystemError({
      source: "webhook/mercadopago",
      eventType: "webhook_error",
      severity: "critical",
      message: "Erro inesperado ao processar webhook Mercado Pago",
      error: err,
    });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
