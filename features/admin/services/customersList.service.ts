/**
 * Service: getCustomersList — deriva base única de clientes agrupando pedidos por e-mail normalizado.
 *
 * Captura compras em guest checkout, calcula LTV/AOV apenas com pedidos confirmados e suporta busca e paginação.
 *
 * Usado em: src/app/admin/(app)/customers/page.tsx.
 */
import {
  CONFIRMED_ORDER_STATUS_SET,
  type CustomerOrderSummary,
  type CustomerRow,
  type CustomersListResult,
} from "@features/admin/types/sales.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface CustomersQueryOptions {
  q?: string;
  sort?: "total_spent" | "confirmed_orders" | "last_order_at";
  dir?: "asc" | "desc";
  page?: number;
}

const ORDERS_LIMIT = 5000;
const PAGE_SIZE = 25;

export async function getCustomersList(
  options: CustomersQueryOptions = {},
): Promise<CustomersListResult> {
  const { q = "", sort = "total_spent", dir = "desc", page = 1 } = options;

  const { data: orders } = await getSupabaseServer()
    .from("orders")
    .select("id, order_number, full_name, email, phone, status, total, payment_method, created_at")
    .order("created_at", { ascending: false })
    .limit(ORDERS_LIMIT);

  const grouped = new Map<
    string,
    {
      email: string;
      name: string | null;
      phone: string | null;
      firstOrderAt: string | null;
      lastOrderAt: string | null;
      confirmedOrders: number;
      totalOrders: number;
      totalSpent: number;
      orders: CustomerOrderSummary[];
    }
  >();

  for (const row of orders ?? []) {
    const emailKey = (row.email ?? "").trim().toLowerCase();
    if (!emailKey) continue;

    const createdAt = row.created_at ?? "";
    const amount = Number(row.total ?? 0);
    const isConfirmed = CONFIRMED_ORDER_STATUS_SET.has(row.status);

    let entry = grouped.get(emailKey);
    if (!entry) {
      entry = {
        email: emailKey,
        name: row.full_name?.trim() || null,
        phone: row.phone?.trim() || null,
        firstOrderAt: createdAt || null,
        lastOrderAt: createdAt || null,
        confirmedOrders: 0,
        totalOrders: 0,
        totalSpent: 0,
        orders: [],
      };
      grouped.set(emailKey, entry);
    } else {
      if (!entry.name && row.full_name?.trim()) entry.name = row.full_name.trim();
      if (!entry.phone && row.phone?.trim()) entry.phone = row.phone.trim();
      if (createdAt && (!entry.firstOrderAt || createdAt < entry.firstOrderAt)) {
        entry.firstOrderAt = createdAt;
      }
      if (createdAt && (!entry.lastOrderAt || createdAt > entry.lastOrderAt)) {
        entry.lastOrderAt = createdAt;
      }
    }

    entry.totalOrders += 1;
    if (isConfirmed) {
      entry.confirmedOrders += 1;
      entry.totalSpent += amount;
    }

    entry.orders.push({
      id: row.id,
      order_number: row.order_number,
      status: row.status,
      total: amount,
      payment_method: row.payment_method,
      created_at: createdAt,
    });
  }

  const allCustomers: CustomerRow[] = Array.from(grouped.values()).map((entry) => ({
    id: entry.email,
    email: entry.email,
    name: entry.name,
    phone: entry.phone,
    first_order_at: entry.firstOrderAt,
    last_order_at: entry.lastOrderAt,
    confirmed_orders: entry.confirmedOrders,
    total_orders: entry.totalOrders,
    total_spent: entry.totalSpent,
    avg_order_value:
      entry.confirmedOrders > 0 ? Math.round(entry.totalSpent / entry.confirmedOrders) : 0,
    orders: entry.orders,
  }));

  const totalCustomersCount = allCustomers.length;
  const confirmedCustomersCount = allCustomers.filter((c) => c.confirmed_orders > 0).length;
  const repeatCustomersCount = allCustomers.filter((c) => c.confirmed_orders >= 2).length;
  const totalConfirmedRevenue = allCustomers.reduce((sum, c) => sum + c.total_spent, 0);
  const avgLtv =
    confirmedCustomersCount > 0 ? Math.round(totalConfirmedRevenue / confirmedCustomersCount) : 0;

  const trimmedQuery = q.trim().toLowerCase();
  const queryDigits = trimmedQuery.replace(/\D/g, "");

  const filtered = trimmedQuery
    ? allCustomers.filter((c) => {
        const matchEmail = c.email.includes(trimmedQuery);
        const matchName = (c.name ?? "").toLowerCase().includes(trimmedQuery);
        const matchPhone =
          (c.phone ?? "").toLowerCase().includes(trimmedQuery) ||
          (queryDigits.length >= 3 && (c.phone ?? "").replace(/\D/g, "").includes(queryDigits));
        return matchEmail || matchName || matchPhone;
      })
    : allCustomers;

  const sorted = [...filtered].sort((a, b) => {
    const cmp =
      sort === "last_order_at"
        ? (a.last_order_at ?? "").localeCompare(b.last_order_at ?? "")
        : a[sort] - b[sort];
    if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
    return (b.last_order_at ?? "").localeCompare(a.last_order_at ?? "");
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const offset = (safePage - 1) * PAGE_SIZE;

  return {
    customers: sorted.slice(offset, offset + PAGE_SIZE),
    total,
    page: safePage,
    totalPages: total === 0 ? 0 : totalPages,
    totalCustomersCount,
    confirmedCustomersCount,
    repeatCustomersCount,
    totalConfirmedRevenue,
    avgLtv,
  };
}
