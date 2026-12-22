/**
 * Serviço de criação de novo pedido e validação de estoque, preços, cupom e frete no checkout.
 */
import { NextResponse } from "next/server";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { calculatePixDiscount, PaymentMethod } from "@features/checkout/consts/checkout.const";
import type { CheckoutCreateInput } from "@features/checkout/schemas/checkoutCreate.schema";
import { dispatchOrderPayment } from "@features/checkout/services/createOrderPayment";
import {
  applyFreeShippingThreshold,
  generateOrderNumber,
} from "@features/checkout/services/checkoutShared";
import { checkStockAvailability } from "@features/checkout/services/stockAvailability.service";
import { validateCoupon } from "@features/coupons/services/couponValidation.service";
import { calculateShippingOptions } from "@shared/lib/melhor-envio/shipping";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { lookupCep } from "@shared/lib/viacep";
import { computeEffectiveInstallments } from "@shared/utils/effectiveInstallments";
import { slugifyCity } from "@shared/utils/slugifyCity";

const PIX_WINDOW_MS = 30 * 60 * 1000;
const BOLETO_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

export async function handleCreateOrder(payload: CheckoutCreateInput): Promise<NextResponse> {
  const { formData, items, couponCode, anonymousId, shippingServiceId, shippingServiceName, shippingPrice } = payload;
  const { identification, address, payment } = formData;

  if (payment.method === PaymentMethod.Card && !payload.cardToken) {
    return NextResponse.json({ error: "Token do cartão ausente." }, { status: 400 });
  }

  const shortages = await checkStockAvailability(
    items.map((i) => ({ variantId: i.variantId, quantity: i.quantity, productName: i.name })),
  );
  if (shortages.length > 0) {
    return NextResponse.json({ error: "Estoque insuficiente", shortages }, { status: 409 });
  }

  const variantIds = Array.from(new Set(items.map((i) => i.variantId)));
  const { data: dbVariants, error: priceError } = await getSupabaseServer()
    .from("product_variants")
    .select("id, products(price, weight, max_installments)")
    .in("id", variantIds);

  if (priceError || !dbVariants) {
    return NextResponse.json({ error: "Failed to verify prices" }, { status: 500 });
  }

  const dbPrice: Record<string, number> = {};
  const dbWeight: Record<string, number> = {};
  const dbMaxInstallments: Record<string, number> = {};

  for (const v of dbVariants) {
    const product = Array.isArray(v.products) ? v.products[0] : v.products;
    if (product && typeof product.price === "number") dbPrice[v.id] = Math.round(product.price);
    if (product && typeof (product as { weight?: number }).weight === "number") {
      dbWeight[v.id] = (product as { weight: number }).weight;
    }
    if (product && typeof (product as { max_installments?: number }).max_installments === "number") {
      dbMaxInstallments[v.id] = (product as { max_installments: number }).max_installments;
    }
  }

  if (items.some((i) => dbPrice[i.variantId] == null)) {
    return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
  }
  const missingWeight = items.find((i) => dbWeight[i.variantId] == null);
  if (missingWeight) {
    console.error("[checkout] weight not set for variant:", missingWeight.variantId);
    return NextResponse.json({ error: "Produto sem peso cadastrado — contate suporte" }, { status: 500 });
  }

  const serverSubtotal = items.reduce((sum, i) => sum + dbPrice[i.variantId] * i.quantity, 0);
  let serverDiscount = 0;
  let appliedCouponId: string | null = null;
  let isFreeShippingCoupon = false;

  if (couponCode) {
    const couponResult = await validateCoupon({
      code: couponCode,
      items: items.map((i) => ({ variantId: i.variantId, productId: i.productId, quantity: i.quantity })),
      email: identification.email,
      cpf: identification.cpf,
    });
    if (!couponResult.ok) {
      return NextResponse.json({ error: `Cupom inválido: ${couponResult.error}` }, { status: 400 });
    }
    serverDiscount = couponResult.coupon.discount_applied_cents;
    appliedCouponId = couponResult.coupon.coupon_id;
    isFreeShippingCoupon = Boolean(
      couponResult.coupon.free_shipping || couponResult.coupon.discount_type === "free_shipping",
    );
  }

  let serverShipping = 0;
  try {
    const resolvedVariants = items.map((i) => ({
      variantId: i.variantId,
      quantity: i.quantity,
      weightG: dbWeight[i.variantId],
      priceCents: dbPrice[i.variantId],
    }));
    const [cepInfo, freeShippingCfg] = await Promise.all([
      lookupCep(address.cep),
      getSetting("free_shipping").catch(() => null),
    ]);
    const citySlug = cepInfo ? slugifyCity(cepInfo.city, cepInfo.state) : undefined;
    const rawOptions = await calculateShippingOptions(address.cep, resolvedVariants, citySlug);
    const options = applyFreeShippingThreshold(rawOptions, serverSubtotal, freeShippingCfg);
    const matchedOption = options.find((o) => o.id === shippingServiceId);
    if (!matchedOption) return NextResponse.json({ error: "Opção de frete inválida." }, { status: 400 });

    const expectedPrice = isFreeShippingCoupon ? 0 : matchedOption.price;
    if (Math.abs(expectedPrice - shippingPrice) > 1) {
      return NextResponse.json({ error: "Preço de frete divergente. Refaça a cotação." }, { status: 400 });
    }
    serverShipping = expectedPrice;
  } catch (err) {
    console.error("[checkout] shipping validation:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Erro ao validar frete. Tente novamente." }, { status: 502 });
  }

  if (payload.cardInstallments) {
    const bulk = await getSetting("installments_bulk");
    const effectiveItems = items.map((i) => ({
      price: dbPrice[i.variantId],
      quantity: i.quantity,
      maxInstallments: dbMaxInstallments[i.variantId] ?? 1,
    }));
    const cartMaxAllowed = computeEffectiveInstallments(effectiveItems, bulk);
    if (payload.cardInstallments > cartMaxAllowed) {
      return NextResponse.json({ error: "Parcelamento acima do permitido", maxAllowed: cartMaxAllowed }, { status: 400 });
    }
  }

  const pixDiscount =
    payment.method === PaymentMethod.PIX
      ? calculatePixDiscount(serverSubtotal - serverDiscount)
      : 0;
  const totalDiscount = serverDiscount + pixDiscount;
  const serverTotal = Math.max(0, serverSubtotal - totalDiscount + serverShipping);
  if (serverTotal <= 0) {
    return NextResponse.json({ error: "Total do pedido inválido." }, { status: 400 });
  }

  const orderNumber = generateOrderNumber();
  const now = Date.now();
  const expiresAt =
    payment.method === PaymentMethod.PIX
      ? new Date(now + PIX_WINDOW_MS).toISOString()
      : payment.method === PaymentMethod.Boleto
        ? new Date(now + BOLETO_WINDOW_MS).toISOString()
        : null;
  const installmentsValue = payment.method === PaymentMethod.Card ? Number(payload.cardInstallments ?? 1) : 1;

  const { data: order, error: orderError } = await getSupabaseServer()
    .from("orders")
    .insert({
      order_number: orderNumber, status: "pending", full_name: identification.fullName,
      email: identification.email, cpf: identification.cpf, phone: identification.phone || null,
      cep: address.cep, street: address.street, street_number: address.number,
      complement: address.complement || null, neighborhood: address.neighborhood, city: address.city, state: address.state,
      payment_method: payment.method, installments: installmentsValue, subtotal: serverSubtotal,
      discount: totalDiscount, shipping: serverShipping, total: serverTotal,
      shipping_service_id: shippingServiceId, shipping_service_name: shippingServiceName,
      coupon_code: couponCode ?? null, anonymous_id: anonymousId || null, expires_at: expiresAt, payment_attempts: 0,
    })
    .select("id")
    .single();

  if (orderError || !order) return NextResponse.json({ error: "Failed to create order" }, { status: 500 });

  await getSupabaseServer().from("order_items").insert(
    items.map((item) => ({
      order_id: order.id, product_id: item.productId, variant_id: item.variantId,
      product_name: item.name, color_name: item.color.name, price: dbPrice[item.variantId],
      quantity: item.quantity, image_url: item.image,
    })),
  );

  return dispatchOrderPayment({
    orderId: order.id, orderNumber, serverTotal, serverDiscount, appliedCouponId, installmentsValue, payload,
  });
}
