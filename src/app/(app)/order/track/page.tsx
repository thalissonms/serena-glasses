/**
 * Página: OrderTrackPage — consulta pública de status e rastreio de pedido.
 *
 * Server Component que valida query params com Zod, busca o pedido no Supabase com PII
 * mascarado e delega a apresentação a OrderTrackForm e OrderTrackResult.
 *
 * Usado em: rota /order/track.
 */
import OrderTrackForm from "@features/orders/components/OrderTrackForm";
import OrderTrackResult from "@features/orders/components/OrderTrackResult";
import { orderTrackQuerySchema } from "@features/orders/schemas/order.schema";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { firstSearchParam } from "@shared/utils/searchParams";
import type { OrderTrackingEvent, TrackOrderData } from "@features/orders/types/order.types";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function maskRecipientName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts[0]} ${parts[1][0]?.toUpperCase() ?? ""}.`;
}

function maskCep(cep: string): string {
  const digits = cep.replace(/\D/g, "");
  return digits.length === 8 ? `*****-${digits.slice(5)}` : "*****";
}

export default async function OrderTrackPage({ searchParams }: Props) {
  const sp = await searchParams;
  const order = firstSearchParam(sp.order);
  const email = firstSearchParam(sp.email);
  const parsedQuery = order && email ? orderTrackQuerySchema.safeParse({ order, email }) : null;
  let orderData: TrackOrderData | null = null;
  let trackingEvents: OrderTrackingEvent[] = [];
  let notFound = false;

  if (parsedQuery && !parsedQuery.success) {
    notFound = true;
  } else if (parsedQuery?.success) {
    const { data } = await getSupabaseServer()
      .from("orders")
      .select(
        `order_number, status, created_at, full_name, street, neighborhood, city, state, cep,
         payment_method, installments, subtotal, total, tracking_code, tracking_carrier,
         order_items ( id, product_name, color_name, price, quantity ),
         order_tracking_events ( id, occurred_at, description, location )`,
      )
      .eq("order_number", parsedQuery.data.order.toUpperCase())
      .eq("email", parsedQuery.data.email.toLowerCase())
      .maybeSingle();

    if (data) {
      const { order_tracking_events = [], order_items = [], ...rest } = data as TrackOrderData & {
        order_tracking_events?: OrderTrackingEvent[];
      };
      trackingEvents = [...order_tracking_events].sort(
        (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime(),
      );
      orderData = {
        ...rest,
        full_name: maskRecipientName(rest.full_name),
        street_number: "***",
        complement: undefined,
        cep: maskCep(rest.cep),
        order_items,
      };
    } else {
      notFound = true;
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-brand-light-surface-0 px-4 py-12 pb-20 text-brand-black transition-colors sm:px-8 dark:bg-brand-dark-surface-0 dark:text-brand-white"
      style={{
        backgroundImage: "url('/backgrounds/bg-grid.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <OrderTrackForm defaultOrder={order} defaultEmail={email} notFound={notFound} />
      {orderData && <OrderTrackResult order={orderData} trackingEvents={trackingEvents} />}
    </div>
  );
}
