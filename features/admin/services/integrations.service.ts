/**
 * Service: integrations — diagnósticos server-only de Melhor Envio, Mercado Pago e Resend.
 *
 * Expõe apenas flags booleanas de segredos, regras comerciais ativas, pedidos recentes
 * e HTML pré-renderizado dos 7 templates transacionais de e-mail.
 *
 * Usado em: src/app/admin/(app)/integrations/{melhor-envio,mercadopago,email}/page.tsx.
 */
import type {
  EmailIntegrationInfo,
  EmailTemplatePreview,
  MelhorEnvioIntegrationInfo,
  MercadoPagoIntegrationInfo,
} from "@features/admin/types/integrations.types";
import { PIX_DISCOUNT_RATE } from "@features/checkout/consts/checkout.const";
import { MAX_ATTEMPTS } from "@features/checkout/services/paymentRetry";
import {
  buildOrderCancelledEmail,
  buildOrderConfirmedEmail,
  buildOrderDeliveredEmail,
  buildOrderPaymentRetryEmail,
  buildOrderReceivedEmail,
  buildOrderShippedEmail,
  buildReviewRequestEmail,
} from "@features/emails/templates/orderTemplates";
import { LEGACY_PAYMENT_ERROR_FALLBACK } from "@features/admin/utils/paymentError";
import { sanitizeErrorText } from "@shared/lib/errorLog";
import { getMeBaseUrl } from "@shared/lib/melhor-envio/client";
import { getStorePackage } from "@shared/lib/melhor-envio/env";
import type { Json } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_BASE_URL?.trim() ||
    process.env.VERCEL_URL?.trim() ||
    "http://localhost:3000";
  const withProtocol =
    raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, "");
}

function formatPaymentError(error: Json | null): string | null {
  if (error === null || error === undefined) return null;
  if (typeof error === "string") {
    const trimmed = error.trim();
    if (trimmed === "[object Object]") return LEGACY_PAYMENT_ERROR_FALLBACK;
    return sanitizeErrorText(trimmed, 140);
  }
  if (typeof error === "object" && !Array.isArray(error)) {
    const statusDetail = typeof error.status_detail === "string" ? error.status_detail : null;
    const rawMessage = typeof error.message === "string" ? error.message.trim() : null;
    const message = rawMessage === "[object Object]" ? LEGACY_PAYMENT_ERROR_FALLBACK : rawMessage;
    if (statusDetail && message) return sanitizeErrorText(`${statusDetail}: ${message}`, 140);
    if (statusDetail) return sanitizeErrorText(statusDetail, 140);
    if (message) return sanitizeErrorText(message, 140);
  }
  return sanitizeErrorText(JSON.stringify(error), 140);
}

export async function getMelhorEnvioIntegrationInfo(): Promise<MelhorEnvioIntegrationInfo> {
  const baseUrl = getMeBaseUrl();
  const isSandbox = baseUrl.includes("sandbox");
  const freeShippingCities = (process.env.FREE_SHIPPING_CITIES ?? "")
    .split(",")
    .map((city) => city.trim())
    .filter(Boolean);
  const services = (process.env.MELHOR_ENVIO_SERVICES ?? "1,2")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  return {
    envLabel: isSandbox ? "SANDBOX" : "PRODUÇÃO",
    baseUrl,
    webhookUrl: `${resolveBaseUrl()}/api/webhooks/melhor-envio`,
    webhookSecretConfigured: Boolean(process.env.MELHOR_ENVIO_WEBHOOK_SECRET?.trim()),
    storeCepConfigured: Boolean(process.env.STORE_CEP?.trim()),
    freeShippingCities,
    services,
    pkg: getStorePackage(),
  };
}

export async function getMercadoPagoIntegrationInfo(): Promise<MercadoPagoIntegrationInfo> {
  const accessToken = process.env.MP_ACCESS_TOKEN?.trim() ?? "";

  const { data, error } = await getSupabaseServer()
    .from("orders")
    .select("id, order_number, mp_payment_id, payment_method, status, payment_error, created_at")
    .order("created_at", { ascending: false })
    .limit(15);

  if (error) {
    throw new Error(error.message);
  }

  return {
    isSandbox: Boolean(accessToken.startsWith("TEST-")),
    envVars: {
      accessTokenConfigured: Boolean(accessToken),
      publicKeyConfigured: Boolean(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY?.trim()),
      webhookSecretConfigured: Boolean(process.env.MP_WEBHOOK_SECRET?.trim()),
    },
    rules: {
      pixDiscountPercent: Math.round(PIX_DISCOUNT_RATE * 100),
      maxCardAttempts: MAX_ATTEMPTS,
      pixExpirationLabel: "30 min",
      boletoExpirationLabel: "2 dias",
    },
    webhookUrl: `${resolveBaseUrl()}/api/webhooks/mercadopago`,
    recentOrders: (data ?? []).map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      mpPaymentId: row.mp_payment_id,
      paymentMethod: row.payment_method,
      status: row.status,
      paymentError: formatPaymentError(row.payment_error),
      createdAt: row.created_at,
    })),
  };
}

function buildEmailTemplates(baseUrl: string): EmailTemplatePreview[] {
  const sampleOrder = {
    orderNumber: "SRN-8K4M2P9Q",
    name: "Mariana",
    items: [
      { name: "Óculos Aurora", colorName: "Preto Brilhante", quantity: 1, price: 24900 },
      { name: "Óculos Solare", colorName: "Tartaruga", quantity: 1, price: 19900 },
    ],
    subtotal: 44800,
    shipping: 2290,
    discount: 4480,
    total: 42610,
    couponCode: "BEMVINDO10",
  };

  return [
    {
      id: "confirmed",
      label: "Pedido Confirmado",
      subject: `Pedido #${sampleOrder.orderNumber} confirmado — Serena Glasses`,
      html: buildOrderConfirmedEmail(sampleOrder),
    },
    {
      id: "received",
      label: "Pedido Recebido",
      subject: `Recebemos seu pedido #${sampleOrder.orderNumber} — Serena Glasses`,
      html: buildOrderReceivedEmail({
        orderNumber: sampleOrder.orderNumber,
        name: sampleOrder.name,
      }),
    },
    {
      id: "shipped",
      label: "Pedido Enviado",
      subject: `Seu pedido #${sampleOrder.orderNumber} foi enviado — Serena Glasses`,
      html: buildOrderShippedEmail({
        orderNumber: sampleOrder.orderNumber,
        name: sampleOrder.name,
        trackingCode: "BR260004918273BR",
        carrier: "Jadlog",
      }),
    },
    {
      id: "delivered",
      label: "Pedido Entregue",
      subject: `Seu pedido #${sampleOrder.orderNumber} chegou — Serena Glasses`,
      html: buildOrderDeliveredEmail({
        orderNumber: sampleOrder.orderNumber,
        name: sampleOrder.name,
      }),
    },
    {
      id: "paymentRetry",
      label: "Nova Tentativa de Pagamento",
      subject: `Conclua o pagamento do pedido #${sampleOrder.orderNumber} — Serena Glasses`,
      html: buildOrderPaymentRetryEmail({
        orderNumber: sampleOrder.orderNumber,
        name: sampleOrder.name,
        shopUrl: `${baseUrl}/checkout/retry/sample-order`,
      }),
    },
    {
      id: "cancelled",
      label: "Pedido Cancelado",
      subject: `Pedido #${sampleOrder.orderNumber} cancelado — Serena Glasses`,
      html: buildOrderCancelledEmail({
        orderNumber: sampleOrder.orderNumber,
        name: sampleOrder.name,
      }),
    },
    {
      id: "reviewRequest",
      label: "Convite de Avaliação",
      subject: "Conte o que achou dos seus novos óculos — Serena Glasses",
      html: buildReviewRequestEmail({
        name: sampleOrder.name,
        productName: "Óculos Aurora",
        reviewUrl: `${baseUrl}/avaliar/sample-token`,
        expiresInDays: 14,
      }),
    },
  ];
}

export async function getEmailIntegrationInfo(): Promise<EmailIntegrationInfo> {
  return {
    resendApiKeyConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    resendFromEmailConfigured: Boolean(process.env.RESEND_FROM_EMAIL?.trim()),
    templates: buildEmailTemplates(resolveBaseUrl()),
  };
}
