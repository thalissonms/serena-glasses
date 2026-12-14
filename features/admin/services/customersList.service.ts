/**
 * Service: getCustomersList — agrega clientes cadastrados com contagem e total gasto em pedidos.
 */
import type { CustomerRow } from "@features/admin/components/customers/CustomersListClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getCustomersList(): Promise<CustomerRow[]> {
  const supabase = getSupabaseServer();

  const [{ data: users }, { data: orders }] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, name, phone, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("orders")
      .select("email, total, status")
      .not("status", "in", "(cancelled,payment_failed,refunded)"),
  ]);

  const byEmail: Record<string, { count: number; total: number }> = {};
  for (const o of orders ?? []) {
    const key = (o.email ?? "").toLowerCase();
    if (!key) continue;
    byEmail[key] ??= { count: 0, total: 0 };
    byEmail[key].count += 1;
    byEmail[key].total += Number(o.total ?? 0);
  }

  return (users ?? []).map((u) => {
    const agg = byEmail[(u.email ?? "").toLowerCase()] ?? { count: 0, total: 0 };
    return {
      id: u.id,
      email: u.email ?? "",
      name: u.name ?? null,
      phone: u.phone ?? null,
      created_at: u.created_at ?? null,
      total_orders: agg.count,
      total_spent: agg.total,
    };
  });
}
