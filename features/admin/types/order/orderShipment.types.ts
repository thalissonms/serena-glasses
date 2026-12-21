/**
 * Types: orderShipment — linhas de pedido e item para emissão de etiqueta Melhor Envio.
 *
 * Reutiliza OrderDetailOrder e OrderDetailItem sem duplicar definições estruturais.
 *
 * Usado em: orderShipment.service, orderShipmentPrint.
 */
import type { OrderDetailItem, OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";

export interface OrderShipmentOrderRow
  extends Pick<
    OrderDetailOrder,
    "id" | "order_number" | "status" | "full_name" | "email" | "phone" | "complement" | "total" | "me_order_id" | "me_status"
  > {
  cpf: string;
  street: string;
  street_number: string;
  neighborhood: string;
  city: string;
  state: string;
  cep: string;
  shipping_service_id: number | null;
}

export type OrderShipmentItemRow = Pick<OrderDetailItem, "product_name" | "quantity" | "price">;
