/**
 * Service: getAdminAnalytics — receita diária dos últimos 30 dias, ticket médio e total de pedidos.
 */
import type { DayRevenue } from "@features/admin/components/analytics/AnalyticsClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface AnalyticsSummary {
  dailyRevenue: DayRevenue[];
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
}

export async function getAdminAnalytics(): Promise<AnalyticsSummary> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: orders } = await getSupabaseServer()
    .from("orders")
    .select("id, total, status, created_at")
    .gte("created_at", thirtyDaysAgo.toISOString())
    .not("status", "in", "(cancelled,payment_failed,refunded)")
    .order("created_at", { ascending: true });

  const dayMap: Record<string, { revenue: number; count: number }> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(d.getDate() + i);
    dayMap[d.toISOString().slice(0, 10)] = { revenue: 0, count: 0 };
  }

  let totalRevenue = 0;
  let totalOrders = 0;

  for (const o of orders ?? []) {
    const key = (o.created_at ?? "").slice(0, 10);
    if (!key || !dayMap[key]) continue;
    const amount = Number(o.total ?? 0);
    dayMap[key].revenue += amount;
    dayMap[key].count += 1;
    totalRevenue += amount;
    totalOrders += 1;
  }

  const dailyRevenue: DayRevenue[] = Object.entries(dayMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, v]) => ({ day, revenue: v.revenue, orders_count: v.count }));

  return {
    dailyRevenue,
    totalRevenue,
    totalOrders,
    avgOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
  };
}
