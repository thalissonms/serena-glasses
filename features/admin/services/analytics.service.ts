/**
 * Service: getAdminAnalytics — métricas reais de receita, pedidos, breakdown e top produtos por período.
 *
 * Alinha receita e ticket médio aos status confirmados do dashboard e agrega order_items reais.
 *
 * Usado em: src/app/admin/(app)/analytics/page.tsx.
 */
import {
  type AnalyticsPeriod,
  type AnalyticsSummary,
  CONFIRMED_ORDER_STATUS_SET,
  CONFIRMED_ORDER_STATUSES,
  type DayRevenue,
  type PaymentMethodBreakdownRow,
  type StatusBreakdownRow,
  type TopProductRow,
} from "@features/admin/types/sales.types";
import { ORDER_STATUSES } from "@features/orders/consts/orders.const";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const ORDERS_LIMIT = 5000;
const ITEMS_LIMIT = 10000;
const CANCELLED_STATUS_SET = new Set(["cancelled", "refunded", "payment_failed"]);

function resolvePeriodDays(period: AnalyticsPeriod): number | null {
  if (period === "7d") return 7;
  if (period === "30d") return 30;
  if (period === "90d") return 90;
  return null;
}

function normalizePaymentMethod(method: string): string {
  if (method === "credit_card") return "card";
  return method;
}

export async function getAdminAnalytics(period: AnalyticsPeriod = "30d"): Promise<AnalyticsSummary> {
  const days = resolvePeriodDays(period);
  const now = new Date();
  const cutoffIso = days ? new Date(now.getTime() - days * 86_400_000).toISOString() : null;
  const supabase = getSupabaseServer();

  let ordersQuery = supabase
    .from("orders")
    .select("id, total, status, payment_method, created_at")
    .order("created_at", { ascending: false })
    .limit(ORDERS_LIMIT);

  let itemsQuery = supabase
    .from("order_items")
    .select("order_id, product_id, product_name, quantity, price, orders!inner(status, created_at)")
    .in("orders.status", [...CONFIRMED_ORDER_STATUSES])
    .limit(ITEMS_LIMIT);

  if (cutoffIso) {
    ordersQuery = ordersQuery.gte("created_at", cutoffIso);
    itemsQuery = itemsQuery.gte("orders.created_at", cutoffIso);
  }

  const [ordersRes, itemsRes] = await Promise.all([ordersQuery, itemsQuery]);
  const orders = ordersRes.data ?? [];
  const rawItems = itemsRes.data ?? [];

  const bucketGranularity: "day" | "month" = days ? "day" : "month";
  const bucketMap = new Map<string, { revenue: number; count: number }>();

  if (days) {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86_400_000);
      bucketMap.set(d.toISOString().slice(0, 10), { revenue: 0, count: 0 });
    }
  }

  let totalRevenue = 0;
  let confirmedOrders = 0;
  let pendingOrders = 0;
  let cancelledOrders = 0;

  const statusMap = new Map<string, { count: number; revenue: number }>();
  const paymentMap = new Map<string, { count: number; revenue: number }>();

  for (const order of orders) {
    const amount = Number(order.total ?? 0);
    const status = order.status;

    const statusEntry = statusMap.get(status) ?? { count: 0, revenue: 0 };
    statusEntry.count += 1;
    statusEntry.revenue += amount;
    statusMap.set(status, statusEntry);

    if (status === "pending") {
      pendingOrders += 1;
      continue;
    }

    if (CANCELLED_STATUS_SET.has(status)) {
      cancelledOrders += 1;
      continue;
    }

    if (!CONFIRMED_ORDER_STATUS_SET.has(status)) continue;

    confirmedOrders += 1;
    totalRevenue += amount;

    const methodKey = normalizePaymentMethod(order.payment_method);
    const payEntry = paymentMap.get(methodKey) ?? { count: 0, revenue: 0 };
    payEntry.count += 1;
    payEntry.revenue += amount;
    paymentMap.set(methodKey, payEntry);

    const createdAt = order.created_at ?? "";
    const bucketKey = bucketGranularity === "day" ? createdAt.slice(0, 10) : createdAt.slice(0, 7);
    if (!bucketKey) continue;
    if (bucketGranularity === "day" && !bucketMap.has(bucketKey)) continue;
    const bucket = bucketMap.get(bucketKey) ?? { revenue: 0, count: 0 };
    bucket.revenue += amount;
    bucket.count += 1;
    bucketMap.set(bucketKey, bucket);
  }

  const dailyRevenue: DayRevenue[] = Array.from(bucketMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, value]) => ({ day, revenue: value.revenue, orders_count: value.count }));

  const productAgg = new Map<
    string,
    { product_id: string | null; product_name: string; quantity: number; revenue: number; orderIds: Set<string> }
  >();

  for (const item of rawItems) {
    const key = item.product_id || item.product_name;
    const current = productAgg.get(key) ?? {
      product_id: item.product_id ?? null,
      product_name: item.product_name,
      quantity: 0,
      revenue: 0,
      orderIds: new Set<string>(),
    };
    const qty = Number(item.quantity ?? 0);
    current.quantity += qty;
    current.revenue += Number(item.price ?? 0) * qty;
    current.orderIds.add(item.order_id);
    productAgg.set(key, current);
  }

  const topProducts: TopProductRow[] = Array.from(productAgg.values())
    .map((entry) => ({
      product_id: entry.product_id,
      product_name: entry.product_name,
      quantity: entry.quantity,
      revenue: entry.revenue,
      orders_count: entry.orderIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.quantity - a.quantity)
    .slice(0, 10);

  const statusOrder = new Map<string, number>(ORDER_STATUSES.map((s, i) => [s, i]));
  const statusBreakdown: StatusBreakdownRow[] = Array.from(statusMap.entries())
    .map(([status, value]) => ({ status, count: value.count, revenue: value.revenue }))
    .sort((a, b) => (statusOrder.get(a.status) ?? 99) - (statusOrder.get(b.status) ?? 99));

  const paymentBreakdown: PaymentMethodBreakdownRow[] = Array.from(paymentMap.entries())
    .map(([payment_method, value]) => ({
      payment_method,
      count: value.count,
      revenue: value.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.count - a.count);

  return {
    period,
    bucketGranularity,
    dailyRevenue,
    totalRevenue,
    confirmedOrders,
    pendingOrders,
    cancelledOrders,
    avgOrderValue: confirmedOrders > 0 ? Math.round(totalRevenue / confirmedOrders) : 0,
    topProducts,
    statusBreakdown,
    paymentBreakdown,
  };
}
