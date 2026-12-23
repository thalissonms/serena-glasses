/**
 * Service: orderShipment — integração com Melhor Envio para geração, impressão e cancelamento.
 *
 * Orquestra carrinho, checkout, geração/polling de etiqueta e persistência no pedido,
 * registrando falhas externas e de banco em `public.error_logs`.
 *
 * Usado em: src/app/api/admin/orders/[id]/shipment/route.ts.
 */
import { NextResponse } from "next/server";
import {
  buildMeCartRequest,
  extractUrlFromPrintRes,
  pollShipmentLabelUrl,
  REQUIRED_STORE_VARS,
} from "@features/admin/services/orderShipmentPrint";
import type { OrderShipmentOrderRow } from "@features/admin/types/order/orderShipment.types";
import { logSystemError } from "@shared/lib/errorLog";
import { meRequest } from "@shared/lib/melhor-envio/client";
import type { MeCartCreateResponse } from "@shared/lib/melhor-envio/types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function createOrderShipment(orderId: string): Promise<NextResponse> {
  const { data: order, error: fetchErr } = await getSupabaseServer()
    .from("orders")
    .select(
      "id, order_number, status, full_name, email, phone, cpf, street, street_number, complement, neighborhood, city, state, cep, shipping_service_id, me_order_id, me_status, total",
    )
    .eq("id", orderId)
    .single();

  if (fetchErr || !order) return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  const o = order as OrderShipmentOrderRow;

  if (o.status !== "paid") {
    return NextResponse.json({ error: "Etiqueta só pode ser gerada para pedidos pagos" }, { status: 422 });
  }
  if (o.me_order_id) return NextResponse.json({ error: "Etiqueta já gerada para este pedido" }, { status: 409 });
  if (!o.shipping_service_id) {
    return NextResponse.json({ error: "Pedido sem serviço de frete definido (legado)" }, { status: 422 });
  }

  const missingVar = REQUIRED_STORE_VARS.find((k) => !process.env[k]);
  if (missingVar) {
    return NextResponse.json({ error: `Configuração da loja incompleta: ${missingVar} ausente` }, { status: 500 });
  }
  if (!o.phone) {
    return NextResponse.json(
      { error: "Pedido sem telefone — corrija no admin antes de gerar etiqueta" },
      { status: 422 },
    );
  }

  const { data: items, error: itemsErr } = await getSupabaseServer()
    .from("order_items")
    .select("product_name, quantity, price, variant_id")
    .eq("order_id", orderId);

  if (itemsErr || !items || items.length === 0) {
    return NextResponse.json({ error: "Itens do pedido não encontrados" }, { status: 404 });
  }

  const variantIds = items.map((i) => i.variant_id).filter((v): v is string => Boolean(v));
  const { data: variants } = await getSupabaseServer()
    .from("product_variants")
    .select("id, product_id")
    .in("id", variantIds);

  const productIds = Array.from(new Set((variants ?? []).map((v) => v.product_id).filter(Boolean))) as string[];
  const { data: products } = await getSupabaseServer().from("products").select("id, weight").in("id", productIds);

  const weightByVariant = new Map<string, number | null>();
  for (const v of variants ?? []) {
    const prod = (products ?? []).find((p) => p.id === v.product_id);
    weightByVariant.set(v.id, prod?.weight ?? null);
  }

  let itemWeightG = 0;
  for (const item of items) {
    const weight = item.variant_id ? weightByVariant.get(item.variant_id) : null;
    if (!weight) {
      return NextResponse.json({ error: `Peso não definido para: ${item.product_name}` }, { status: 500 });
    }
    itemWeightG += weight * item.quantity;
  }

  const cartBody = buildMeCartRequest(o, items, itemWeightG);

  let meOrderId = "";
  let labelUrl: string | null = null;
  let stage: "cart" | "checkout" | "generate" | "poll" = "cart";
  try {
    const cartRes = await meRequest<MeCartCreateResponse>("POST", "/api/v2/me/cart", cartBody);
    meOrderId = cartRes.id;
    stage = "checkout";
    await meRequest("POST", "/api/v2/me/shipment/checkout", { orders: [meOrderId] });
    stage = "generate";
    await meRequest("POST", "/api/v2/me/shipment/generate", { orders: [meOrderId] });
    stage = "poll";
    labelUrl = await pollShipmentLabelUrl(meOrderId);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[admin/shipment] ME error:", msg);
    await logSystemError({
      source: "admin/order-shipment",
      eventType: "shipping_error",
      severity: /saldo|balance|insufficient/i.test(msg) ? "critical" : "error",
      message: `Falha no Melhor Envio durante ${stage}`,
      error: err,
      context: { orderId, meOrderId: meOrderId || null, stage },
    });
    if (/saldo|balance|insufficient/i.test(msg)) {
      return NextResponse.json({ error: "Saldo insuficiente no Melhor Envio. Recarregue sua conta." }, { status: 402 });
    }
    return NextResponse.json({ error: `Erro ao gerar etiqueta: ${msg}` }, { status: 502 });
  }

  const { error: updateErr } = await getSupabaseServer()
    .from("orders")
    .update({ me_order_id: meOrderId, me_label_url: labelUrl ?? null, me_status: "generated", updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (updateErr) {
    await logSystemError({
      source: "admin/order-shipment",
      eventType: "shipping_error",
      severity: "critical",
      message: "Etiqueta gerada no Melhor Envio mas falhou ao persistir no pedido",
      error: updateErr,
      context: { orderId, meOrderId, stage: "persist" },
    });
    return NextResponse.json(
      { error: "Etiqueta gerada mas falha ao salvar. Contate suporte.", me_label_url: labelUrl },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, me_order_id: meOrderId, me_label_url: labelUrl });
}

export async function getOrderShipmentLabel(orderId: string): Promise<NextResponse> {
  const { data: order } = await getSupabaseServer()
    .from("orders")
    .select("id, me_order_id, me_label_url")
    .eq("id", orderId)
    .single();

  if (!order) return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  const typed = order as { me_order_id: string | null };
  if (!typed.me_order_id) return NextResponse.json({ error: "Nenhuma etiqueta gerada" }, { status: 422 });

  try {
    const printRes = await meRequest<Record<string, unknown>>("POST", "/api/v2/me/shipment/print", {
      mode: "private",
      orders: [typed.me_order_id],
    });
    const labelUrl = extractUrlFromPrintRes(printRes, typed.me_order_id);
    if (!labelUrl) {
      return NextResponse.json(
        { error: "Etiqueta ainda sendo processada pelo Melhor Envio. Aguarde alguns segundos e tente novamente." },
        { status: 202 },
      );
    }

    await getSupabaseServer()
      .from("orders")
      .update({ me_label_url: labelUrl, updated_at: new Date().toISOString() })
      .eq("id", orderId);

    return NextResponse.json({ ok: true, me_label_url: labelUrl });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[admin/shipment/GET] ME error:", msg);
    await logSystemError({
      source: "admin/order-shipment",
      eventType: "shipping_error",
      severity: "error",
      message: "Falha ao obter URL de impressão da etiqueta no Melhor Envio",
      error: err,
      context: { orderId, meOrderId: typed.me_order_id, stage: "print" },
    });
    return NextResponse.json({ error: `Erro ao obter etiqueta: ${msg}` }, { status: 502 });
  }
}

export async function cancelOrderShipment(orderId: string): Promise<NextResponse> {
  const { data: order, error: fetchErr } = await getSupabaseServer()
    .from("orders")
    .select("id, me_order_id, me_status")
    .eq("id", orderId)
    .single();

  if (fetchErr || !order) return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  const typed = order as { me_order_id: string | null; me_status: string | null };
  if (!typed.me_order_id) return NextResponse.json({ error: "Nenhuma etiqueta gerada para este pedido" }, { status: 422 });
  if (typed.me_status === "posted") {
    return NextResponse.json({ error: "Etiqueta já postada — não é possível cancelar" }, { status: 422 });
  }

  try {
    await meRequest("POST", "/api/v2/me/shipment/cancel", { orders: [typed.me_order_id] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[admin/shipment/cancel] ME error:", msg);
    await logSystemError({
      source: "admin/order-shipment",
      eventType: "shipping_error",
      severity: "error",
      message: "Falha ao cancelar etiqueta no Melhor Envio",
      error: err,
      context: { orderId, meOrderId: typed.me_order_id, stage: "cancel" },
    });
    return NextResponse.json({ error: `Erro ao cancelar etiqueta: ${msg}` }, { status: 502 });
  }

  const { error: updateErr } = await getSupabaseServer()
    .from("orders")
    .update({ me_order_id: null, me_label_url: null, me_status: "canceled", updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (updateErr) {
    await logSystemError({
      source: "admin/order-shipment",
      eventType: "shipping_error",
      severity: "critical",
      message: "Etiqueta cancelada no Melhor Envio mas falhou ao atualizar pedido",
      error: updateErr,
      context: { orderId, meOrderId: typed.me_order_id, stage: "cancel_persist" },
    });
  }

  return NextResponse.json({ ok: true });
}
