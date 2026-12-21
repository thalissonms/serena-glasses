/**
 * Helpers compartilhados do fluxo server-side de checkout e retry de pagamento.
 * Centraliza geração de pedido, cálculo de frete grátis por faixa, cobrança MP por cartão e cupons.
 */
import { NextResponse } from "next/server";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";
import { classifyMpError, MAX_ATTEMPTS, userMessageFor } from "@features/checkout/services/paymentRetry";
import { sendOrderConfirmationEmail } from "@features/emails/services/sendOrderEmail.service";
import type { ShippingQuoteOption } from "@shared/lib/melhor-envio/types";
import { getMpPayment } from "@shared/lib/mercadopago/server";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export function generateOrderNumber(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "SRN-";
  for (let i = 0; i < 8; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}

export function buildMpPayer(identification: { fullName: string; email: string; cpf: string }) {
  const [first, ...rest] = identification.fullName.trim().split(/\s+/);
  return {
    email: identification.email,
    first_name: first || identification.fullName,
    last_name: rest.join(" ") || first || identification.fullName,
    identification: { type: "CPF", number: identification.cpf.replace(/\D/g, "") },
  };
}

export function getNotificationUrl(): string {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? process.env.VERCEL_URL ?? "";
  const baseUrl = base.startsWith("http") ? base : `https://${base}`;
  return `${baseUrl}/api/webhooks/mercadopago`;
}

export function applyFreeShippingThreshold(
  options: ShippingQuoteOption[],
  subtotalCents: number,
  freeCfg: SettingValue<"free_shipping"> | null,
): ShippingQuoteOption[] {
  if (!freeCfg?.enabled || subtotalCents < freeCfg.threshold_cents) {
    return options;
  }
  return options.map((opt) => ({
    ...opt,
    price: 0,
    free_reason: opt.free_reason ?? "threshold",
  }));
}

export async function insertCouponUsageIfNeeded(
  orderId: string,
  couponId: string,
  email: string,
  discountCents: number,
): Promise<void> {
  const { count } = await getSupabaseServer()
    .from("coupon_usages")
    .select("id", { count: "exact", head: true })
    .eq("order_id", orderId);

  if (!count || count === 0) {
    await getSupabaseServer().from("coupon_usages").insert({
      coupon_id: couponId,
      order_id: orderId,
      email: email.toLowerCase().trim(),
      discount_applied_cents: discountCents,
    });
  }
}

export async function cancelOrder(orderId: string, reason: string): Promise<void> {
  await getSupabaseServer()
    .from("orders")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancel_reason: reason })
    .eq("id", orderId);
}

interface CardAttemptInput {
  orderId: string;
  orderNumber: string;
  totalCents: number;
  nextAttempt: number;
  cardToken: string;
  cardPaymentMethodId?: string;
  cardInstallments: number;
  payer: ReturnType<typeof buildMpPayer>;
  email: string;
  couponId?: string | null;
  couponCode?: string | null;
  discountCents: number;
}

export async function processCardPaymentAttempt({
  orderId,
  orderNumber,
  totalCents,
  nextAttempt,
  cardToken,
  cardPaymentMethodId,
  cardInstallments,
  payer,
  email,
  couponId,
  couponCode,
  discountCents,
}: CardAttemptInput): Promise<NextResponse> {
  try {
    const mpRes = await getMpPayment().create({
      body: {
        transaction_amount: totalCents / 100,
        description: `Serena Glasses #${orderNumber}`,
        token: cardToken,
        payment_method_id: cardPaymentMethodId,
        installments: cardInstallments,
        external_reference: orderId,
        notification_url: getNotificationUrl(),
        payer,
      },
      requestOptions: { idempotencyKey: `${orderId}-${nextAttempt}` },
    });

    await getSupabaseServer()
      .from("orders")
      .update({ payment_attempts: nextAttempt, mp_payment_id: String(mpRes.id), installments: cardInstallments })
      .eq("id", orderId);

    const mpStatus = mpRes.status;

    if (mpStatus === "approved") {
      await getSupabaseServer()
        .from("orders")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", orderId);

      let resolvedCouponId = couponId ?? null;
      if (!resolvedCouponId && couponCode) {
        const { data: couponRow } = await getSupabaseServer()
          .from("coupons").select("id").eq("code", couponCode).maybeSingle();
        resolvedCouponId = couponRow?.id ?? null;
      }
      if (resolvedCouponId) {
        await insertCouponUsageIfNeeded(orderId, resolvedCouponId, email, discountCents);
      }

      await sendOrderConfirmationEmail({ orderNumber, name: payer.first_name, email, orderId })
        .catch((err) => console.error("[checkout] email error:", err));

      return NextResponse.json({
        ok: true, kind: "approved", orderId, orderNumber,
        attempts: nextAttempt, maxAttempts: MAX_ATTEMPTS,
        payment: { type: "card", status: "approved" },
      });
    }

    if (mpStatus === "rejected") {
      const statusDetail = (mpRes as { status_detail?: string }).status_detail ?? "cc_rejected_other_reason";
      const kind = classifyMpError(statusDetail);
      const isCancelled = kind === "definitive_rejection" || (nextAttempt >= MAX_ATTEMPTS && kind === "data_error");

      await getSupabaseServer()
        .from("orders")
        .update({
          status: isCancelled ? "cancelled" : "payment_failed",
          ...(isCancelled && { cancelled_at: new Date().toISOString(), cancel_reason: "payment_attempts_exhausted" }),
          payment_error: { status_detail: statusDetail, mp_status: mpStatus },
        })
        .eq("id", orderId);

      return NextResponse.json(
        {
          ok: false, kind: isCancelled ? "cancelled" : kind, orderId, attempts: nextAttempt, maxAttempts: MAX_ATTEMPTS,
          errorMessage: isCancelled
            ? "Pedido cancelado após múltiplas falhas de pagamento. Você pode criar um novo pedido com outro cartão."
            : userMessageFor(kind, nextAttempt),
        },
        { status: 422 },
      );
    }

    return NextResponse.json({
      ok: true, kind: "approved", orderId, orderNumber,
      attempts: nextAttempt, maxAttempts: MAX_ATTEMPTS,
      payment: { type: "card", status: mpStatus },
    });
  } catch (mpErr: unknown) {
    const errMsg = mpErr instanceof Error ? mpErr.message : String(mpErr);
    await getSupabaseServer()
      .from("orders")
      .update({ status: "payment_failed", payment_error: { message: errMsg } })
      .eq("id", orderId);
    return NextResponse.json({ error: "Erro ao processar pagamento. Tente novamente." }, { status: 502 });
  }
}
