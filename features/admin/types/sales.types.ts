/**
 * Types: sales — contratos tipados da Fase 3 para analytics, pedidos, envios e clientes.
 *
 * Centraliza constantes de status confirmados e DTOs compartilhados entre services e componentes client.
 *
 * Usado em: dashboard, analytics, orders, shipments e customers do painel admin.
 */
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";
import type { OrderInterface } from "@features/admin/types/order/orders.types";
import type { OrderTimeline } from "@features/admin/types/order/shipments.types";
import type { Json } from "@shared/lib/supabase/database.types";

export const CONFIRMED_ORDER_STATUSES = [
  "paid",
  "processing",
  "shipped",
  "delivered",
] as const;

export const CONFIRMED_ORDER_STATUS_SET = new Set<string>(CONFIRMED_ORDER_STATUSES);

export type AnalyticsPeriod = "7d" | "30d" | "90d" | "total";

export interface DayRevenue {
  day: string;
  revenue: number;
  orders_count: number;
}

export interface TopProductRow {
  product_id: string | null;
  product_name: string;
  quantity: number;
  revenue: number;
  orders_count: number;
}

export interface StatusBreakdownRow {
  status: string;
  count: number;
  revenue: number;
}

export interface PaymentMethodBreakdownRow {
  payment_method: string;
  count: number;
  revenue: number;
}

export interface AnalyticsSummary {
  period: AnalyticsPeriod;
  bucketGranularity: "day" | "month";
  dailyRevenue: DayRevenue[];
  totalRevenue: number;
  confirmedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  avgOrderValue: number;
  topProducts: TopProductRow[];
  statusBreakdown: StatusBreakdownRow[];
  paymentBreakdown: PaymentMethodBreakdownRow[];
}

export interface OrderListRow extends OrderInterface {
  me_order_id: string | null;
  me_status: string | null;
}

export interface OrderExportRow {
  order_number: string;
  created_at: string | null;
  status: string;
  full_name: string;
  email: string;
  phone: string | null;
  cpf: string;
  city: string;
  state: string;
  cep: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  shipping: number;
  total: number;
  shipping_service_name: string | null;
  tracking_code: string | null;
  tracking_carrier: string | null;
  me_order_id: string | null;
  me_status: string | null;
  mp_payment_id: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
}

export interface OrderDetailOrderWithError extends OrderDetailOrder {
  payment_error: Json | null;
}

export interface ShipmentRow extends OrderTimeline {
  full_name: string;
  order_status: string;
  me_order_id: string | null;
  me_status: string | null;
  tracking_code: string | null;
  tracking_carrier: string | null;
  shipping_service_name: string | null;
  events_count: number;
}

export interface CustomerOrderSummary {
  id: string;
  order_number: string;
  status: string;
  total: number;
  payment_method: string;
  created_at: string;
}

export interface CustomerRow {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  first_order_at: string | null;
  last_order_at: string | null;
  confirmed_orders: number;
  total_orders: number;
  total_spent: number;
  avg_order_value: number;
  orders: CustomerOrderSummary[];
}

export interface CustomersListResult {
  customers: CustomerRow[];
  total: number;
  page: number;
  totalPages: number;
  totalCustomersCount: number;
  confirmedCustomersCount: number;
  repeatCustomersCount: number;
  totalConfirmedRevenue: number;
  avgLtv: number;
}
