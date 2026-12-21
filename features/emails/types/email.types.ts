/**
 * Types: email — contratos tipados de tipos e parâmetros dos e-mails transacionais de pedido.
 *
 * Inclui frete (shipping) ao lado de subtotal, desconto e total na confirmação do pedido.
 *
 * Usado em: resendClient, sendOrderEmail.service, orderTemplates.
 */

export const ORDER_EMAIL_TYPES = [
  "confirmation",
  "received",
  "shipped",
  "delivered",
  "payment-retry",
  "review-request",
  "cancelled",
] as const;

export type OrderEmailType = (typeof ORDER_EMAIL_TYPES)[number];

export interface OrderEmailItem {
  name: string;
  colorName: string;
  quantity: number;
  price: number;
}

export interface OrderEmailParams {
  orderNumber: string;
  name: string;
  items: OrderEmailItem[];
  subtotal: number;
  shipping?: number;
  discount: number;
  total: number;
  couponCode?: string | null;
}
