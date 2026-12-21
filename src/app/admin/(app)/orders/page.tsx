/**
 * Page: /admin/orders — listagem de pedidos com filtros server-side e validação de query string.
 *
 * Evita NaN em paginação e normaliza searchParams antes de chamar getOrdersList.
 *
 * Usado em: Sidebar → Vendas → Pedidos.
 */
import { OrdersListClient } from "@features/admin/components/orders/OrdersListClient";
import { getOrdersList } from "@features/admin/services/ordersList.service";
import { adminOrdersQuerySchema } from "@features/orders/schemas/order.schema";
import { requireAdmin } from "@shared/lib/auth/admin";
import { firstSearchParam } from "@shared/utils/searchParams";

export const dynamic = "force-dynamic";

export default async function AdminV2OrdersPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("/admin/login");

  const sp = await props.searchParams;
  const parsed = adminOrdersQuerySchema.parse({
    q: firstSearchParam(sp.q),
    status: firstSearchParam(sp.status),
    from: firstSearchParam(sp.from),
    to: firstSearchParam(sp.to),
    page: firstSearchParam(sp.page),
  });

  const result = await getOrdersList({
    q: parsed.q,
    status: parsed.status,
    from: parsed.from,
    to: parsed.to,
    page: parsed.page,
  });

  return (
    <OrdersListClient
      result={result}
      initialQ={parsed.q ?? ""}
      initialStatus={parsed.status ?? ""}
      initialFrom={parsed.from ?? ""}
      initialTo={parsed.to ?? ""}
      currentPage={parsed.page}
    />
  );
}
