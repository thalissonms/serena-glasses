/**
 * Types: ordersStatus — reexporta status canônicos de pedido para compatibilidade no admin.
 *
 * Mantém a fonte da verdade em @features/orders/consts/orders.const.
 *
 * Usado em: features/admin/types/order/orders.types, OrdersListClient, OrderDetailClient.
 */
export {
  ORDER_STATUSES,
  isOrderStatus,
  type OrderStatus,
  type OrderStatus as OrderStatusType,
} from "@features/orders/consts/orders.const";
