/**
 * Page: /admin/customers — listagem de clientes com total gasto e quantidade de pedidos.
 */
import { CustomersListClient } from "@features/admin/components/customers/CustomersListClient";
import { getCustomersList } from "@features/admin/services/customersList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2CustomersPage() {
  await requireAdmin("/admin/login");
  const customers = await getCustomersList();
  return <CustomersListClient customers={customers} />;
}
