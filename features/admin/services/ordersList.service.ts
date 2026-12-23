/**
 * Service: ordersList — listagem paginada e exportação filtrada de pedidos para `/admin/orders`.
 *
 * Compartilha os filtros server-side (status, método de pagamento, período e busca) entre tabela e CSV.
 *
 * Usado em: src/app/admin/(app)/orders/page.tsx, src/app/api/admin/orders/export/route.ts.
 */
import type { OrderExportRow, OrderListRow } from "@features/admin/types/sales.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface OrderFilters {
  q?: string;
  status?: string;
  payment_method?: string;
  from?: string;
  to?: string;
  page?: number;
}

export interface OrdersListResult {
  orders: OrderListRow[];
  total: number;
  page: number;
  totalPages: number;
}

const PAGE_SIZE = 25;
const EXPORT_LIMIT = 5000;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeOrderSearch(q: string): string {
  return q
    .trim()
    .slice(0, 100)
    .replace(/[%_\\]/g, "\\$&")
    .replace(/[,()*."']/g, "")
    .trim();
}

function applyOrderFilters<
  T extends {
    eq: (col: string, val: string) => T;
    in: (col: string, vals: readonly string[]) => T;
    gte: (col: string, val: string) => T;
    lte: (col: string, val: string) => T;
    or: (filters: string) => T;
  },
>(query: T, filters: Omit<OrderFilters, "page">): T {
  let next = query;
  if (filters.status) {
    next = next.eq("status", filters.status);
  }
  if (filters.payment_method) {
    if (filters.payment_method === "card") {
      next = next.in("payment_method", ["card", "credit_card"]);
    } else {
      next = next.eq("payment_method", filters.payment_method);
    }
  }
  if (filters.from && ISO_DATE_REGEX.test(filters.from)) {
    next = next.gte("created_at", `${filters.from}T00:00:00`);
  }
  if (filters.to && ISO_DATE_REGEX.test(filters.to)) {
    next = next.lte("created_at", `${filters.to}T23:59:59.999`);
  }
  if (filters.q) {
    const safeQ = sanitizeOrderSearch(filters.q);
    if (safeQ) {
      next = next.or(
        `order_number.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,email.ilike.%${safeQ}%`,
      );
    }
  }
  return next;
}

export async function getOrdersList(filters: OrderFilters = {}): Promise<OrdersListResult> {
  const { page = 1, ...filterParams } = filters;
  const offset = (page - 1) * PAGE_SIZE;

  const baseQuery = getSupabaseServer()
    .from("orders")
    .select(
      "id, order_number, full_name, email, total, payment_method, status, created_at, me_order_id, me_status",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1);

  const { data, count } = await applyOrderFilters(baseQuery, filterParams);
  const total = count ?? 0;

  return {
    orders: (data ?? []) as OrderListRow[],
    total,
    page,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

export async function getOrdersForExport(
  filters: Omit<OrderFilters, "page"> = {},
): Promise<OrderExportRow[]> {
  const baseQuery = getSupabaseServer()
    .from("orders")
    .select(
      "order_number, created_at, status, full_name, email, phone, cpf, city, state, cep, " +
        "payment_method, subtotal, discount, coupon_code, shipping, total, " +
        "shipping_service_name, tracking_code, tracking_carrier, me_order_id, me_status, " +
        "mp_payment_id, paid_at, shipped_at, delivered_at",
    )
    .order("created_at", { ascending: false })
    .limit(EXPORT_LIMIT);

  const { data, error } = await applyOrderFilters(baseQuery, filters);
  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []) as unknown as OrderExportRow[];
}
