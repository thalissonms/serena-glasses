/**
 * Serviço de retry de pagamento com cartão para pedidos existentes com status `payment_failed`.
 * Verifica titularidade (e-mail + CPF), disponibilidade de estoque, limite de tentativas e parcelamento.
 */
import { NextResponse } from "next/server";
import { getSetting } from "@features/admin/services/siteSettings.service";
import type { CheckoutCreateInput } from "@features/checkout/schemas/checkoutCreate.schema";
import {
  buildMpPayer,
  cancelOrder,
  processCardPaymentAttempt,
} from "@features/checkout/services/checkoutShared";
import { MAX_ATTEMPTS } from "@features/checkout/services/paymentRetry";
import { checkStockAvailability } from "@features/checkout/services/stockAvailability.service";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { computeEffectiveInstallments } from "@shared/utils/effectiveInstallments";

export async function handleCheckoutRetry(
  orderId: string,
  payload: CheckoutCreateInput,
): Promise<NextResponse> {
  const { identification } = payload.formData;
  const cardToken = payload.cardToken;

  if (!cardToken) {
    return NextResponse.json({ error: "Token do cartão ausente." }, { status: 400 });
  }

  const { data: existingOrder, error: fetchError } = await getSupabaseServer()
    .from("orders")
    .select("id, status, payment_attempts, order_number, full_name, email, cpf, coupon_code, discount, total")
    .eq("id", orderId)
    .single();

  if (fetchError || !existingOrder) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }

  const emailMatches =
    existingOrder.email.toLowerCase().trim() === identification.email.toLowerCase().trim();
  const cpfMatches =
    existingOrder.cpf.replace(/\D/g, "") === identification.cpf.replace(/\D/g, "");

  if (!emailMatches || !cpfMatches) {
    return NextResponse.json({ error: "Pedido não pertence a este titular." }, { status: 403 });
  }

  if (existingOrder.status !== "payment_failed") {
    return NextResponse.json(
      {
        ok: false,
        kind: existingOrder.status === "cancelled" ? "cancelled" : "data_error",
        orderId,
        attempts: existingOrder.payment_attempts,
        maxAttempts: MAX_ATTEMPTS,
        errorMessage: "Este pedido não está elegível para nova tentativa.",
      },
      { status: 422 },
    );
  }

  if (existingOrder.payment_attempts >= MAX_ATTEMPTS) {
    await cancelOrder(orderId, "payment_attempts_exhausted");
    return NextResponse.json(
      {
        ok: false,
        kind: "cancelled",
        orderId,
        attempts: existingOrder.payment_attempts,
        maxAttempts: MAX_ATTEMPTS,
        errorMessage: "Pedido cancelado após múltiplas falhas de pagamento. Você pode criar um novo pedido com outro cartão.",
      },
      { status: 422 },
    );
  }

  const { data: orderItems, error: itemsErr } = await getSupabaseServer()
    .from("order_items")
    .select("variant_id, product_id, product_name, quantity, price")
    .eq("order_id", orderId);

  if (itemsErr || !orderItems || orderItems.length === 0) {
    return NextResponse.json({ error: "Itens do pedido não encontrados" }, { status: 404 });
  }

  const stockItems = orderItems
    .filter((i): i is typeof i & { variant_id: string } => Boolean(i.variant_id))
    .map((i) => ({
      variantId: i.variant_id,
      quantity: i.quantity,
      productName: i.product_name,
    }));

  const shortages = await checkStockAvailability(stockItems);
  if (shortages.length > 0) {
    return NextResponse.json({ error: "Estoque insuficiente", shortages }, { status: 409 });
  }

  if (payload.cardInstallments) {
    const bulk = await getSetting("installments_bulk");
    const productIds = Array.from(
      new Set(orderItems.map((i) => i.product_id).filter((pid): pid is string => Boolean(pid))),
    );
    const maxInstallmentsMap = new Map<string, number>();
    if (productIds.length > 0) {
      const { data: productRows } = await getSupabaseServer()
        .from("products")
        .select("id, max_installments")
        .in("id", productIds);
      for (const p of productRows ?? []) {
        maxInstallmentsMap.set(p.id, p.max_installments);
      }
    }
    const effectiveItems = orderItems.map((i) => ({
      price: i.price,
      quantity: i.quantity,
      maxInstallments: i.product_id ? (maxInstallmentsMap.get(i.product_id) ?? 1) : 1,
    }));
    const cartMaxAllowed = computeEffectiveInstallments(effectiveItems, bulk);
    if (payload.cardInstallments > cartMaxAllowed) {
      return NextResponse.json(
        { error: "Parcelamento acima do permitido", maxAllowed: cartMaxAllowed },
        { status: 400 },
      );
    }
  }

  await getSupabaseServer().from("orders").update({ status: "pending" }).eq("id", orderId);

  return processCardPaymentAttempt({
    orderId,
    orderNumber: existingOrder.order_number,
    totalCents: existingOrder.total,
    nextAttempt: existingOrder.payment_attempts + 1,
    cardToken,
    cardPaymentMethodId: payload.cardPaymentMethodId,
    cardInstallments: Number(payload.cardInstallments ?? 1),
    payer: buildMpPayer(identification),
    email: existingOrder.email,
    couponCode: existingOrder.coupon_code,
    discountCents: existingOrder.discount,
  });
}
