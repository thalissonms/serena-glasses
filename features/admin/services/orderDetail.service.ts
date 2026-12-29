/**
 * Service: getOrderDetail — carrega pedido com erro de pagamento, itens e eventos de rastreio.
 *
 * Enriquece os itens com hex/nome de cor da variante correspondente no catálogo.
 *
 * Usado em: src/app/admin/(app)/orders/[id]/page.tsx.
 */
import type {
  OrderDetailItem,
  TrackingEvent,
} from "@features/admin/types/order/orderDetail.types";
import type { OrderDetailOrderWithError } from "@features/admin/types/sales.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface OrderDetailData {
  order: OrderDetailOrderWithError;
  items: OrderDetailItem[];
  events: TrackingEvent[];
}

export async function getOrderDetail(id: string): Promise<OrderDetailData | null> {
  const db = getSupabaseServer();

  const [orderResult, itemsResult, eventsResult] = await Promise.all([
    db
      .from("orders")
      .select(
        "id, order_number, status, created_at, updated_at, full_name, email, cpf, phone, " +
          "street, street_number, complement, neighborhood, city, state, cep, " +
          "total, shipping, discount, coupon_code, payment_method, payment_error, " +
          "mp_payment_id, paid_at, shipped_at, delivered_at, expires_at, " +
          "cancelled_at, cancel_reason, tracking_code, tracking_carrier, " +
          "payment_attempts, me_order_id, me_label_url, me_status, shipping_service_name",
      )
      .eq("id", id)
      .single(),
    db
      .from("order_items")
      .select("id, product_name, color_name, quantity, price, variant_id")
      .eq("order_id", id),
    db
      .from("order_tracking_events")
      .select("id, occurred_at, description, location")
      .eq("order_id", id)
      .order("occurred_at", { ascending: false }),
  ]);

  if (orderResult.error || !orderResult.data) return null;

  const rawItems = (itemsResult.data ?? []) as Array<{
    id: string;
    product_name: string;
    color_name: string | null;
    quantity: number;
    price: number;
    variant_id: string | null;
  }>;

  const variantIds = rawItems.map((i) => i.variant_id).filter((v): v is string => Boolean(v));
  const variantColorMap = new Map<string, { color_hex: string | null; color_name: string | null }>();

  if (variantIds.length > 0) {
    const { data: variants } = await db
      .from("product_variants")
      .select("id, color_hex, color_name")
      .in("id", variantIds);

    for (const v of variants ?? []) {
      variantColorMap.set(v.id as string, {
        color_hex: (v.color_hex as string | null) ?? null,
        color_name: (v.color_name as string | null) ?? null,
      });
    }
  }

  const items: OrderDetailItem[] = rawItems.map((item) => {
    const variantColor = item.variant_id ? variantColorMap.get(item.variant_id) : undefined;
    return {
      id: item.id,
      product_name: item.product_name,
      quantity: item.quantity,
      price: item.price,
      variant_id: item.variant_id,
      color: variantColor?.color_hex ?? null,
      color_label: variantColor?.color_name ?? item.color_name ?? null,
    };
  });

  return {
    order: orderResult.data as unknown as OrderDetailOrderWithError,
    items,
    events: (eventsResult.data ?? []) as TrackingEvent[],
  };
}
