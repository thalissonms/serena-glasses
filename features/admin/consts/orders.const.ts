/**
 * Constants: orders — reexporta status canônicos de pedido para compatibilidade no admin.
 *
 * Mantém a fonte da verdade em @features/orders/consts/orders.const.
 *
 * Usado em: features/admin/components/orders/*, features/admin/services/*.
 */
export {
  ORDER_STATUSES,
  isOrderStatus,
  type OrderStatus,
} from "@features/orders/consts/orders.const";
