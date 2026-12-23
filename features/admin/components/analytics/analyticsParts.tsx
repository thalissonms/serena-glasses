"use client";
/**
 * Component: analyticsParts — barra diária/mensal e formatadores reais do dashboard de analytics.
 *
 * Exibe receita confirmada por bucket de tempo sem dados mockados nem desvios de fuso horário.
 *
 * Usado em: features/admin/components/analytics/AnalyticsClient.tsx.
 */
import type { DayRevenue } from "@features/admin/types/sales.types";

export function formatAnalyticsBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatBucketLabel(key: string, granularity: "day" | "month"): string {
  const parts = key.split("-");
  if (granularity === "month" && parts.length >= 2) {
    return `${parts[1]}/${parts[0].slice(2)}`;
  }
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return key;
}

export function formatPaymentLabel(method: string): string {
  if (method === "pix") return "PIX";
  if (method === "card" || method === "credit_card") return "Cartão";
  if (method === "boleto" || method === "boleto_bancario") return "Boleto";
  if (method === "mercadopago") return "Mercado Pago";
  return method;
}

export function RevenueBar({
  day,
  revenue,
  maxRevenue,
  granularity,
  showLabel,
}: {
  day: DayRevenue;
  revenue: number;
  maxRevenue: number;
  granularity: "day" | "month";
  showLabel: boolean;
}) {
  const pct = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;
  const isEmpty = revenue === 0;
  const label = formatBucketLabel(day.day, granularity);

  return (
    <div className="flex flex-col items-center gap-1 group flex-1 min-w-0">
      <div className="relative w-full flex items-end" style={{ height: "96px" }}>
        <div
          className="w-full transition-all"
          style={{
            height: isEmpty ? "2px" : `${Math.max(pct, 3)}%`,
            background: isEmpty
              ? "rgba(255,255,255,0.06)"
              : pct > 80
                ? "linear-gradient(to top, var(--brand-pink), #FF6BD6)"
                : pct > 40
                  ? "linear-gradient(to top, var(--brand-pink), #7FD8FF)"
                  : "linear-gradient(to top, #FFD700, #FFE87A)",
            boxShadow: isEmpty
              ? "none"
              : pct > 80
                ? "0 0 8px rgba(255,0,182,0.4)"
                : pct > 40
                  ? "0 0 8px rgba(255,0,182,0.3)"
                  : "0 0 6px rgba(255,215,0,0.25)",
          }}
        />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-[#0a0a0a] border border-brand-pink/30 font-mono text-[9px] text-white/80 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
          <div>{label}</div>
          <div className="text-[#FFD700]">{formatAnalyticsBRL(revenue)}</div>
          <div className="text-white/40">{day.orders_count} conf.</div>
        </div>
      </div>
      <span className="font-mono text-[9px] text-white/25 whitespace-nowrap h-4">
        {showLabel ? label : ""}
      </span>
    </div>
  );
}
