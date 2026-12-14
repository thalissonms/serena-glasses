/**
 * Templates HTML dos e-mails transacionais de pedidos e convites de avaliação.
 * Escapa todas as entradas dinâmicas com `escapeHtml` para prevenir HTML injection.
 */
import { escapeHtml, wrapInLayout } from "@features/emails/templates/emailLayout";
import type { OrderEmailItem, OrderEmailParams } from "@features/emails/types/email.types";

export type { OrderEmailParams };

function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

function buildItemRows(items: OrderEmailItem[]): string {
  return items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 8px;border-bottom:1px solid #fce7f3;">
          <strong style="font-family:'Poppins',sans-serif;font-size:13px;">${escapeHtml(item.name)}</strong><br/>
          <span style="font-size:11px;color:#888;">${escapeHtml(item.colorName)} · ${item.quantity}x</span>
        </td>
        <td style="padding:12px 8px;border-bottom:1px solid #fce7f3;text-align:right;font-family:'Poppins',sans-serif;font-size:13px;white-space:nowrap;">
          ${formatBRL(item.price * item.quantity)}
        </td>
      </tr>`,
    )
    .join("");
}

function buildTotalsRows(
  subtotal: number,
  discount: number,
  total: number,
  couponCode?: string | null,
  shipping = 0,
): string {
  if (discount <= 0 && shipping <= 0) {
    return `<tr>
      <td style="padding:16px 8px 0;font-weight:700;font-family:'Poppins',sans-serif;font-size:14px;text-transform:uppercase;letter-spacing:1px;">Total</td>
      <td style="padding:16px 8px 0;text-align:right;font-weight:900;font-family:'Poppins',sans-serif;font-size:18px;color:#FF00B6;">${formatBRL(total)}</td>
    </tr>`;
  }
  const shippingRow = `
    <tr>
      <td style="padding:4px 8px 0;font-size:13px;font-family:'Poppins',sans-serif;color:#555;">Frete</td>
      <td style="padding:4px 8px 0;text-align:right;font-size:13px;font-family:'Poppins',sans-serif;color:#555;">${shipping > 0 ? formatBRL(shipping) : "Grátis"}</td>
    </tr>`;
  const discountRow =
    discount > 0
      ? `
    <tr>
      <td style="padding:4px 8px 0;font-size:13px;font-family:'Poppins',sans-serif;color:#FF00B6;">Cupom${couponCode ? ` (${escapeHtml(couponCode)})` : ""}</td>
      <td style="padding:4px 8px 0;text-align:right;font-size:13px;font-family:'Poppins',sans-serif;color:#FF00B6;">-${formatBRL(discount)}</td>
    </tr>`
      : "";
  return `
    <tr>
      <td style="padding:8px 8px 0;font-size:13px;font-family:'Poppins',sans-serif;color:#555;">Subtotal</td>
      <td style="padding:8px 8px 0;text-align:right;font-size:13px;font-family:'Poppins',sans-serif;color:#555;">${formatBRL(subtotal)}</td>
    </tr>${shippingRow}${discountRow}
    <tr>
      <td style="padding:16px 8px 0;font-weight:700;font-family:'Poppins',sans-serif;font-size:14px;text-transform:uppercase;letter-spacing:1px;">Total</td>
      <td style="padding:16px 8px 0;text-align:right;font-weight:900;font-family:'Poppins',sans-serif;font-size:18px;color:#FF00B6;">${formatBRL(total)}</td>
    </tr>`;
}

function orderBadgeHtml(orderNumber: string): string {
  return `<div style="background:#FFF0FA;border:2px solid #000;padding:16px 20px;display:inline-block;margin-bottom:24px;">
    <p style="margin:0 0 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#888;">Número do pedido</p>
    <p style="margin:0;font-size:20px;font-weight:900;font-family:'Poppins',sans-serif;color:#111;">#${escapeHtml(orderNumber)}</p>
  </div>`;
}

const SUPPORT_FOOTER = `<p style="margin:24px 0 0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">
  Dúvidas? Fale com a gente pelo Instagram <strong>@serenaglasses</strong>
</p>`;

export function buildOrderConfirmedEmail(params: OrderEmailParams): string {
  const { orderNumber, name, items, subtotal, shipping = 0, discount, total, couponCode } = params;
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Seu pedido foi confirmado e o pagamento aprovado. Em breve você receberá atualizações sobre o envio.
      </p>
      ${orderBadgeHtml(orderNumber)}
      <h2 style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#111;border-bottom:2px solid #000;padding-bottom:8px;margin:0 0 0;">Itens do pedido</h2>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${buildItemRows(items)}
        ${buildTotalsRows(subtotal, discount, total, couponCode, shipping)}
      </table>
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildOrderReceivedEmail(params: Pick<OrderEmailParams, "orderNumber" | "name">): string {
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(params.name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Recebemos seu pedido! Assim que confirmarmos o pagamento, você receberá outro e-mail com a confirmação.
      </p>
      ${orderBadgeHtml(params.orderNumber)}
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildOrderShippedEmail(params: { orderNumber: string; name: string; trackingCode?: string; carrier?: string }): string {
  const { orderNumber, name, trackingCode, carrier } = params;
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">Seu pedido foi enviado!</p>
      ${orderBadgeHtml(orderNumber)}
      ${trackingCode ? `
      <div style="background:#f8f8f8;border:2px solid #000;padding:16px 20px;display:inline-block;margin-bottom:24px;">
        <p style="margin:0 0 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#888;">Código de rastreio${carrier ? ` (${escapeHtml(carrier)})` : ""}</p>
        <p style="margin:0;font-size:16px;font-weight:900;font-family:'Poppins',sans-serif;color:#111;">${escapeHtml(trackingCode)}</p>
      </div>` : ""}
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildOrderPaymentRetryEmail(params: Pick<OrderEmailParams, "orderNumber" | "name"> & { shopUrl: string }): string {
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(params.name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Não conseguimos processar o pagamento do seu pedido. Mas calma — <strong>seu pedido continua reservado</strong> e você pode tentar de novo agora com outro cartão ou via PIX.
      </p>
      ${orderBadgeHtml(params.orderNumber)}
      <div style="margin:0 0 28px;">
        <a href="${escapeHtml(params.shopUrl)}" style="display:inline-block;background:#FF00B6;color:#fff;text-decoration:none;font-family:'Poppins',sans-serif;font-weight:900;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;padding:14px 28px;border:2px solid #000;box-shadow:4px 4px 0 #000;">
          Tentar novamente →
        </a>
      </div>
      <p style="margin:0;font-size:12px;color:#aaa;line-height:1.6;">Se não houver pagamento em 2 dias, o pedido será cancelado automaticamente.</p>
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildOrderDeliveredEmail(params: { orderNumber: string; name: string }): string {
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(params.name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Seu pedido foi entregue! Esperamos que você adore seus novos óculos.
      </p>
      ${orderBadgeHtml(params.orderNumber)}
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Curtiu? Compartilhe sua foto com a gente no Instagram <strong>@serenaglasses</strong>!
      </p>
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildOrderCancelledEmail(params: Pick<OrderEmailParams, "orderNumber" | "name">): string {
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(params.name)}</strong>!</p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Seu pedido foi cancelado. Se você tiver dúvidas ou precisar de ajuda, entre em contato.
      </p>
      ${orderBadgeHtml(params.orderNumber)}
      ${SUPPORT_FOOTER}
    </td></tr>`);
}

export function buildReviewRequestEmail(params: {
  name: string;
  productName: string;
  reviewUrl: string;
  expiresInDays?: number;
}): string {
  const { name, productName, reviewUrl, expiresInDays = 14 } = params;
  return wrapInLayout(`
    <tr><td style="padding:32px;">
      <p style="margin:0 0 8px;font-size:16px;color:#111;">Olá, <strong>${escapeHtml(name)}</strong>!</p>
      <p style="margin:0 0 8px;font-size:14px;color:#555;line-height:1.6;">
        Seu pedido foi entregue — que tal nos contar o que achou?
      </p>
      <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
        Sua opinião sobre <strong>${escapeHtml(productName)}</strong> ajuda outras clientes a escolherem melhor.
      </p>
      <div style="text-align:center;margin:0 0 28px;">
        <a href="${escapeHtml(reviewUrl)}" style="display:inline-block;background:#FF00B6;color:#fff;text-decoration:none;font-family:'Poppins',sans-serif;font-weight:900;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;padding:16px 32px;border:2px solid #000;box-shadow:4px 4px 0 #000;">
          &#9733; Avaliar meu pedido
        </a>
      </div>
      <p style="margin:0;font-size:11px;color:#bbb;text-align:center;line-height:1.6;">
        Este link é pessoal e expira em ${expiresInDays} dias.
      </p>
      ${SUPPORT_FOOTER}
    </td></tr>`);
}
