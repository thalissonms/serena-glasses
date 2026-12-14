/**
 * Types: orders — contratos públicos canônicos de pedido e rastreio.
 *
 * Compartilhados entre página pública de rastreamento, componentes e projeções admin.
 *
 * Usado em: features/orders/components/*, features/admin/types/order/*, src/app/(app)/order/track/page.tsx.
 */

export interface OrderTrackingEvent {
  id: string;
  occurred_at: string;
  description: string;
  location: string | null;
}

export interface PublicTrackOrderItem {
  id: string;
  product_name: string;
  color_name: string;
  price: number;
  quantity: number;
}

export interface TrackOrderData {
  order_number: string;
  status: string;
  created_at: string;
  full_name: string;
  street: string;
  street_number: string;
  complement?: string | null;
  neighborhood: string;
  city: string;
  state: string;
  cep: string;
  payment_method: string;
  installments: number;
  subtotal: number;
  total: number;
  tracking_code?: string | null;
  tracking_carrier?: string | null;
  order_items: PublicTrackOrderItem[];
}
