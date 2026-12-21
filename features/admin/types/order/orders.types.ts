/**
 * Types: orders — modelo de pedido resumido para listagem administrativa.
 *
 * Tipagem de saída de ordersList.service e consumo nas tabelas do /admin/orders.
 *
 * Usado em: ordersList.service, OrdersListClient.
 */
import type { OrderStatusType } from "./ordersStatus.types";

export interface OrderInterface {
  id: string;
  order_number: string;
  full_name: string;
  total: number | null;
  status: OrderStatusType;
  created_at: string;
  payment_method: string;
  email: string;
}
