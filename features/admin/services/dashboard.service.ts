/**
 * Service: getDashboardV2Data — métricas consolidadas do dashboard administrativo.
 *
 * Separa pedidos confirmados de pendentes, limita a janela de agregação e conta avaliações pendentes.
 *
 * Usado em: src/app/admin/(app)/page.tsx, DashboardClient.tsx.
 */
import { unstable_cache } from "next/cache";
import { LOW_STOCK_THRESHOLD } from "@features/admin/consts/products.const";
import {
  CONFIRMED_ORDER_STATUSES,
  CONFIRMED_ORDER_STATUS_SET,
} from "@features/admin/types/sales.types";
import { meRequest } from "@shared/lib/melhor-envio/client";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const ALL_TIME_LIMIT = 5000;
const WINDOW_LIMIT = 5000;

export interface TimeRangeMetrics {
  revenue: number;
  orders: number;
  pendingOrders: number;
  aov: number;
  customers: number;
}

export interface LatestOrder {
  id: string;
  order_number: string;
  full_name: string;
  total: number | null;
  status: string;
  created_at: string;
  payment_method: string;
}

export interface LowStockItem {
  id: string;
  color_name: string;
  stock_quantity: number;
  product_id: string;
  product_name: string;
  product_slug: string;
}

export interface SparklinePoint {
  date: string;
  revenue: number;
}

export interface DashboardV2Data {
  today: TimeRangeMetrics;
  week: TimeRangeMetrics;
  month: TimeRangeMetrics;
  allTime: TimeRangeMetrics;
  allTimeTruncated: boolean;
  pendingCount: number;
  pendingReviewsCount: number;
  sparkline: SparklinePoint[];
  latestOrders: LatestOrder[];
  lowStockAlerts: LowStockItem[];
}

type WindowOrderRow = {
  total: number | null;
  status: string;
  created_at: string;
  email: string;
};

type ConfirmedOrderRow = {
  total: number | null;
  email: string;
};

export const getMeHealthCached = unstable_cache(
  async (): Promise<{ connected: boolean; accountEmail: string | null }> => {
    try {
      const me = await meRequest<{ email: string }>("GET", "/api/v2/me");
      return { connected: true, accountEmail: me.email };
    } catch {
      return { connected: false, accountEmail: null };
    }
  },
  ["me-health-v2"],
  { revalidate: 300 },
);

function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

function computeWindowMetrics(orders: WindowOrderRow[]): TimeRangeMetrics {
  const confirmed = orders.filter((o) => CONFIRMED_ORDER_STATUS_SET.has(o.status));
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const revenue = confirmed.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
  const customers = new Set(confirmed.map((o) => normalizeEmail(o.email)).filter(Boolean)).size;

  return {
    revenue,
    orders: confirmed.length,
    pendingOrders,
    aov: confirmed.length > 0 ? Math.round(revenue / confirmed.length) : 0,
    customers,
  };
}

function buildSparkline(orders: WindowOrderRow[]): SparklinePoint[] {
  const map = new Map<string, number>();
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000);
    map.set(d.toISOString().slice(0, 10), 0);
  }
  const cutoffMs = now - 30 * 86_400_000;
  for (const o of orders) {
    if (!CONFIRMED_ORDER_STATUS_SET.has(o.status)) continue;
    if (new Date(o.created_at).getTime() < cutoffMs) continue;
    const key = o.created_at.slice(0, 10);
    if (map.has(key)) map.set(key, (map.get(key) ?? 0) + Number(o.total ?? 0));
  }
  return Array.from(map.entries()).map(([date, revenue]) => ({ date, revenue }));
}

export async function getDashboardV2Data(): Promise<DashboardV2Data> {
  const now = new Date();
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();
  const weekStart = new Date(now.getTime() - 7 * 86_400_000).toISOString();
  const monthStart = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const supabase = getSupabaseServer();

  const [
    windowOrdersRes,
    allTimeConfirmedRes,
    pendingTotalRes,
    pendingReviewsRes,
    latestRes,
    lowStockRes,
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("total, status, created_at, email")
      .gte("created_at", monthStart)
      .in("status", [...CONFIRMED_ORDER_STATUSES, "pending"])
      .order("created_at", { ascending: false })
      .limit(WINDOW_LIMIT),

    supabase
      .from("orders")
      .select("total, email", { count: "exact" })
      .in("status", [...CONFIRMED_ORDER_STATUSES])
      .order("created_at", { ascending: false })
      .limit(ALL_TIME_LIMIT),

    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),

    supabase
      .from("product_reviews")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .not("review_submitted_at", "is", null),

    supabase
      .from("orders")
      .select("id, order_number, full_name, total, status, created_at, payment_method")
      .order("created_at", { ascending: false })
      .limit(10),

    supabase
      .from("product_variants")
      .select("id, color_name, stock_quantity, product_id, products(id, name, slug)")
      .lt("stock_quantity", LOW_STOCK_THRESHOLD)
      .order("stock_quantity", { ascending: true })
      .limit(20),
  ]);

  const windowOrders = (windowOrdersRes.data ?? []) as WindowOrderRow[];
  const allTimeRows = (allTimeConfirmedRes.data ?? []) as ConfirmedOrderRow[];
  const pendingCount = pendingTotalRes.count ?? 0;
  const pendingReviewsCount = pendingReviewsRes.count ?? 0;
  const allTimeRevenue = allTimeRows.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
  const allTimeConfirmedCount = allTimeConfirmedRes.count ?? allTimeRows.length;
  const allTimeCustomers = new Set(allTimeRows.map((o) => normalizeEmail(o.email)).filter(Boolean)).size;

  const latestOrders: LatestOrder[] = (latestRes.data ?? []).map((o) => ({
    id: o.id,
    order_number: o.order_number,
    full_name: o.full_name,
    total: o.total,
    status: o.status,
    created_at: o.created_at ?? "",
    payment_method: o.payment_method,
  }));

  const lowStockAlerts: LowStockItem[] = (lowStockRes.data ?? [])
    .map((v) => {
      const product = Array.isArray(v.products) ? v.products[0] : v.products;
      if (!product) return null;
      return {
        id: v.id,
        color_name: v.color_name,
        stock_quantity: v.stock_quantity,
        product_id: v.product_id,
        product_name: product.name,
        product_slug: product.slug,
      };
    })
    .filter((item): item is LowStockItem => item !== null);

  return {
    today: computeWindowMetrics(windowOrders.filter((o) => o.created_at >= todayStart)),
    week: computeWindowMetrics(windowOrders.filter((o) => o.created_at >= weekStart)),
    month: computeWindowMetrics(windowOrders),
    allTime: {
      revenue: allTimeRevenue,
      orders: allTimeConfirmedCount,
      pendingOrders: pendingCount,
      aov: allTimeRows.length > 0 ? Math.round(allTimeRevenue / allTimeRows.length) : 0,
      customers: allTimeCustomers,
    },
    allTimeTruncated: (allTimeConfirmedRes.count ?? 0) > ALL_TIME_LIMIT,
    pendingCount,
    pendingReviewsCount,
    sparkline: buildSparkline(windowOrders),
    latestOrders,
    lowStockAlerts,
  };
}
