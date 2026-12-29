/**
 * Page: /admin/orders — listagem de pedidos com filtros server-side e paginação validada.
 *
 * Normaliza q, status, payment_method, período e page na query string antes de consultar getOrdersList.
 *
 * Usado em: Sidebar → Vendas → Pedidos.
 */
import { OrdersListClient } from "@features/admin/components/orders/OrdersListClient";
import { adminOrdersListQuerySchema } from "@features/admin/schemas/ordersAdmin.schema";
import { getOrdersList } from "@features/admin/services/ordersList.service";
import { requireAdmin } from "@shared/lib/auth/admin";
import { firstSearchParam } from "@shared/utils/searchParams";

export const dynamic = "force-dynamic";

export default async function AdminV2OrdersPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("/admin/login");

  const sp = await props.searchParams;
  const parsed = adminOrdersListQuerySchema.parse({
    q: firstSearchParam(sp.q),
    status: firstSearchParam(sp.status),
    payment_method: firstSearchParam(sp.payment_method),
    from: firstSearchParam(sp.from),
    to: firstSearchParam(sp.to),
    page: firstSearchParam(sp.page),
  });

  const result = await getOrdersList({
    q: parsed.q,
    status: parsed.status,
    payment_method: parsed.payment_method,
    from: parsed.from,
    to: parsed.to,
    page: parsed.page,
  });

  return (
    <OrdersListClient
      result={result}
      initialQ={parsed.q ?? ""}
      initialStatus={parsed.status ?? ""}
      initialPaymentMethod={parsed.payment_method ?? ""}
      initialFrom={parsed.from ?? ""}
      initialTo={parsed.to ?? ""}
      currentPage={parsed.page}
    />
  );
}
