/**
 * Page: /admin/customers — base única de clientes derivada de pedidos agrupados por e-mail.
 *
 * Suporta busca por nome/e-mail/telefone, ordenação e paginação server-side via query string.
 *
 * Usado em: Sidebar → Vendas → Clientes.
 */
import { CustomersListClient } from "@features/admin/components/customers/CustomersListClient";
import { customersListQuerySchema } from "@features/admin/schemas/ordersAdmin.schema";
import { getCustomersList } from "@features/admin/services/customersList.service";
import { requireAdmin } from "@shared/lib/auth/admin";
import { firstSearchParam } from "@shared/utils/searchParams";

export const dynamic = "force-dynamic";

export default async function AdminV2CustomersPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("/admin/login");
  const sp = await props.searchParams;
  const parsed = customersListQuerySchema.parse({
    q: firstSearchParam(sp.q),
    sort: firstSearchParam(sp.sort),
    dir: firstSearchParam(sp.dir),
    page: firstSearchParam(sp.page),
  });

  const result = await getCustomersList({
    q: parsed.q,
    sort: parsed.sort,
    dir: parsed.dir,
    page: parsed.page,
  });

  return (
    <CustomersListClient
      result={result}
      initialQ={parsed.q ?? ""}
      sortKey={parsed.sort}
      sortDir={parsed.dir}
    />
  );
}
