/**
 * Constants: orders — status canônicos de pedido e reserva de estoque.
 *
 * Centraliza a máquina de estados dos pedidos compartilhada entre vitrine, checkout e admin.
 *
 * Usado em: features/orders, features/products, features/home, features/checkout, features/coupons, features/admin.
 */

export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "payment_failed",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

export const STOCK_RESERVING_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
] as const satisfies readonly OrderStatus[];
