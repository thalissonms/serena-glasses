/**
 * Service: sendOrderEmail — dispara e-mails transacionais de ciclo de vida do pedido.
 */
import { getFromAddress, sendTransactionalEmail } from "@features/emails/services/resendClient";
import {
  buildOrderCancelledEmail,
  buildOrderConfirmedEmail,
  buildOrderDeliveredEmail,
  buildOrderPaymentRetryEmail,
  buildOrderReceivedEmail,
  buildOrderShippedEmail,
} from "@features/emails/templates/orderTemplates";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface SendConfirmationParams {
  orderNumber: string;
  name: string;
  email: string;
  orderId: string;
}

export async function sendOrderConfirmationEmail(params: SendConfirmationParams): Promise<void> {
  const { orderNumber, name, email, orderId } = params;

  const [{ data: items }, { data: order }] = await Promise.all([
    getSupabaseServer()
      .from("order_items")
      .select("product_name, color_name, quantity, price")
      .eq("order_id", orderId),
    getSupabaseServer()
      .from("orders")
      .select("subtotal, discount, shipping, total, coupon_code")
      .eq("id", orderId)
      .single(),
  ]);

  await sendTransactionalEmail("confirmation", {
    from: getFromAddress(),
    to: email,
    subject: `Pagamento confirmado #${orderNumber} ✦ Serena Glasses`,
    html: buildOrderConfirmedEmail({
      orderNumber,
      name,
      items: (items ?? []).map((i) => ({
        name: i.product_name,
        colorName: i.color_name,
        quantity: i.quantity,
        price: i.price,
      })),
      subtotal: order?.subtotal ?? 0,
      shipping: order?.shipping ?? 0,
      discount: order?.discount ?? 0,
      total: order?.total ?? 0,
      couponCode: order?.coupon_code,
    }),
  });
}

export async function sendOrderReceivedEmail(params: {
  orderNumber: string;
  name: string;
  email: string;
}): Promise<void> {
  await sendTransactionalEmail("received", {
    from: getFromAddress(),
    to: params.email,
    subject: `Pedido recebido #${params.orderNumber} ✦ Serena Glasses`,
    html: buildOrderReceivedEmail({ orderNumber: params.orderNumber, name: params.name }),
  });
}

export async function sendOrderShippedEmail(params: {
  orderNumber: string;
  name: string;
  email: string;
  trackingCode?: string;
  carrier?: string;
}): Promise<void> {
  await sendTransactionalEmail("shipped", {
    from: getFromAddress(),
    to: params.email,
    subject: `Pedido enviado #${params.orderNumber} — Serena Glasses`,
    html: buildOrderShippedEmail(params),
  });
}

export async function sendOrderDeliveredEmail(params: {
  orderNumber: string;
  name: string;
  email: string;
}): Promise<void> {
  await sendTransactionalEmail("delivered", {
    from: getFromAddress(),
    to: params.email,
    subject: `Pedido entregue #${params.orderNumber} ✦ Serena Glasses`,
    html: buildOrderDeliveredEmail({ orderNumber: params.orderNumber, name: params.name }),
  });
}

export async function sendOrderPaymentRetryEmail(params: {
  orderNumber: string;
  name: string;
  email: string;
}): Promise<void> {
  const shopUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  await sendTransactionalEmail("payment-retry", {
    from: getFromAddress(),
    to: params.email,
    subject: `Tente novamente o pagamento #${params.orderNumber} ✦ Serena Glasses`,
    html: buildOrderPaymentRetryEmail({ orderNumber: params.orderNumber, name: params.name, shopUrl }),
  });
}

export async function sendOrderCancelledEmail(params: {
  orderNumber: string;
  name: string;
  email: string;
}): Promise<void> {
  await sendTransactionalEmail("cancelled", {
    from: getFromAddress(),
    to: params.email,
    subject: `Pedido cancelado #${params.orderNumber} ✦ Serena Glasses`,
    html: buildOrderCancelledEmail({ orderNumber: params.orderNumber, name: params.name }),
  });
}
