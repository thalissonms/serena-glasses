/**
 * Types: orderDetail — contratos tipados para detalhe completo de pedido no painel admin.
 *
 * Reutiliza OrderTrackingEvent de @features/orders/types/order.types.
 *
 * Usado em: orderDetail.service, OrderDetailClient, orderShipment.types.
 */
import type { OrderTrackingEvent } from "@features/orders/types/order.types";

export interface OrderDetailOrder {
  id: string;
  order_number: string;
  status: string;
  created_at: string;
  updated_at: string | null;
  full_name: string;
  email: string;
  cpf: string | null;
  phone: string | null;
  street: string | null;
  street_number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  cep: string | null;
  total: number;
  shipping: number | null;
  discount: number;
  coupon_code: string | null;
  payment_method: string;
  mp_payment_id: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  expires_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  tracking_code: string | null;
  tracking_carrier: string | null;
  payment_attempts: number;
  me_order_id: string | null;
  me_label_url: string | null;
  me_status: string | null;
  shipping_service_name: string | null;
}

export interface OrderDetailItem {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
  variant_id: string | null;
  color: string | null;
  color_label: string | null;
}

export type TrackingEvent = OrderTrackingEvent;
