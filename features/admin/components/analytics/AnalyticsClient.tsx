"use client";
/**
 * Component: AnalyticsClient — painel de métricas reais com seletor de período e top produtos.
 *
 * Exibe apenas dados confirmados vindos do Supabase, distribuição por status e método de pagamento.
 *
 * Usado em: src/app/admin/(app)/analytics/page.tsx.
 */
import Link from "next/link";
import { BarChart2, Clock, CreditCard, DollarSign, ShoppingBag, TrendingUp, XCircle } from "lucide-react";
import {
  formatAnalyticsBRL,
  formatPaymentLabel,
  RevenueBar,
} from "@features/admin/components/analytics/analyticsParts";
import { OrderStatusBadge } from "@features/admin/components/orders/OrderDetailPrimitives";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import type { AnalyticsPeriod, AnalyticsSummary } from "@features/admin/types/sales.types";

const PERIOD_OPTIONS: Array<{ value: AnalyticsPeriod; label: string }> = [
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
  { value: "90d", label: "90 dias" },
  { value: "total", label: "Total" },
];

const PERIOD_LABEL: Record<AnalyticsPeriod, string> = {
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  total: "Todo o período",
};

interface Props {
  summary: AnalyticsSummary;
}

export function AnalyticsClient({ summary }: Props) {
  const maxRevenue = Math.max(...summary.dailyRevenue.map((d) => d.revenue), 1);
  const maxPaymentRevenue = Math.max(...summary.paymentBreakdown.map((p) => p.revenue), 1);
  const totalStatusCount = summary.statusBreakdown.reduce((sum, s) => sum + s.count, 0);
  const labelStep = Math.max(1, Math.ceil(summary.dailyRevenue.length / 10));

  const kpis = [
    {
      label: "Receita Confirmada",
      value: formatAnalyticsBRL(summary.totalRevenue),
      sub: "pagos, em prod., env. ou entr.",
      icon: DollarSign,
      color: "text-[#FFD700]",
      border: "border-[#FFD700]/30",
    },
    {
      label: "Pedidos Confirmados",
      value: summary.confirmedOrders.toString(),
      sub: `${summary.pendingOrders} pendente${summary.pendingOrders !== 1 ? "s" : ""}`,
      icon: ShoppingBag,
      color: "text-brand-pink",
      border: "border-brand-pink/30",
    },
    {
      label: "Ticket Médio",
      value: summary.avgOrderValue > 0 ? formatAnalyticsBRL(summary.avgOrderValue) : "—",
      sub: "somente confirmados",
      icon: TrendingUp,
      color: "text-brand-blue",
      border: "border-brand-blue/30",
    },
    {
      label: "Cancel. / Falhos",
      value: summary.cancelledOrders.toString(),
      sub: "excluídos da receita",
      icon: XCircle,
      color: "text-red-400",
      border: "border-red-500/25",
    },
  ];

  const periodActions = (
    <div className="flex flex-wrap items-center gap-1.5">
      {PERIOD_OPTIONS.map((opt) => {
        const isActive = summary.period === opt.value;
        return (
          <Link
            key={opt.value}
            href={`/admin/analytics?period=${opt.value}`}
            className={[
              "px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] border transition-colors rounded-none whitespace-nowrap",
              isActive
                ? "border-brand-pink/60 text-brand-pink bg-brand-pink/10 shadow-[inset_0_0_12px_rgba(255,0,182,0.12)]"
                : "border-white/10 text-white/35 hover:border-white/30 hover:text-white/70",
            ].join(" ")}
          >
            [ {opt.label} ]
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart2}
        title="Analytics"
        subtitle={`${PERIOD_LABEL[summary.period]} · métricas reais de pedidos confirmados`}
        actions={periodActions}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`border ${kpi.border} bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
                  {`// ${kpi.label}`}
                </p>
                <Icon size={16} className={kpi.color} />
              </div>
              <p className={`font-poppins font-bold text-2xl tabular-nums ${kpi.color}`}>
                {kpi.value}
              </p>
              <p className="font-mono text-[10px] text-white/25 mt-1 uppercase tracking-wider">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border border-white/10 bg-[#050505] p-5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            {`// Receita ${summary.bucketGranularity === "month" ? "Mensal" : "Diária"} — ${PERIOD_LABEL[summary.period]}`}
          </p>
          <span className="font-mono text-[10px] text-white/25 uppercase tracking-widest">
            hover para detalhes
          </span>
        </div>

        {summary.dailyRevenue.length === 0 ? (
          <div className="flex items-center justify-center py-14">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">
              Sem receita confirmada no período
            </span>
          </div>
        ) : (
          <div className="flex items-end gap-1 overflow-x-auto pt-10 pb-1">
            {summary.dailyRevenue.map((bucket, idx) => (
              <RevenueBar
                key={bucket.day}
                day={bucket}
                revenue={bucket.revenue}
                maxRevenue={maxRevenue}
                granularity={summary.bucketGranularity}
                showLabel={
                  summary.bucketGranularity === "month" ||
                  idx === 0 ||
                  idx === summary.dailyRevenue.length - 1 ||
                  idx % labelStep === 0
                }
              />
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-white/5">
          <div className="flex flex-wrap items-center gap-4">
            {[
              { color: "var(--brand-pink)", label: "> 80% do pico" },
              { color: "#7FD8FF", label: "> 40% do pico" },
              { color: "#FFD700", label: "< 40% do pico" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5" style={{ backgroundColor: item.color }} />
                <span className="font-mono text-[10px] text-white/30">{item.label}</span>
              </div>
            ))}
          </div>
          <span className="font-mono text-[11px] text-white/50 tabular-nums">
            Total confirmado: {formatAnalyticsBRL(summary.totalRevenue)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="border border-white/10 bg-[#050505] p-5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={14} className="text-brand-pink" />
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
              {"// Pedidos por Status"}
            </p>
          </div>
          {summary.statusBreakdown.length === 0 ? (
            <p className="font-mono text-[11px] text-white/20 py-6 text-center uppercase tracking-widest">
              Nenhum pedido no período
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {summary.statusBreakdown.map((row) => {
                const pct = totalStatusCount > 0 ? Math.round((row.count / totalStatusCount) * 100) : 0;
                return (
                  <div key={row.status} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <OrderStatusBadge status={row.status} />
                      <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                        <span className="text-white/70">
                          {row.count} ped. ({pct}%)
                        </span>
                        <span className="text-white/35 w-24 text-right">
                          {formatAnalyticsBRL(row.revenue)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1 bg-white/5 w-full">
                      <div className="h-full bg-brand-pink/60" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border border-white/10 bg-[#050505] p-5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard size={14} className="text-brand-blue" />
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
              {"// Métodos de Pagamento (Confirmados)"}
            </p>
          </div>
          {summary.paymentBreakdown.length === 0 ? (
            <p className="font-mono text-[11px] text-white/20 py-6 text-center uppercase tracking-widest">
              Sem pagamentos confirmados no período
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {summary.paymentBreakdown.map((row) => {
                const widthPct = Math.max(4, Math.round((row.revenue / maxPaymentRevenue) * 100));
                const sharePct =
                  summary.totalRevenue > 0
                    ? Math.round((row.revenue / summary.totalRevenue) * 100)
                    : 0;
                return (
                  <div key={row.payment_method} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-white/75 uppercase tracking-wider">
                        {formatPaymentLabel(row.payment_method)}
                      </span>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-white/40">
                          {row.count} ped. ({sharePct}%)
                        </span>
                        <span className="text-[#FFD700]/85 w-24 text-right">
                          {formatAnalyticsBRL(row.revenue)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1 bg-white/5 w-full">
                      <div className="h-full bg-brand-blue/70" style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="border border-white/10 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="px-5 py-3.5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            {"// Top 10 Produtos por Receita Confirmada"}
          </p>
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/25">
            fonte: order_items
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#050505] border-b border-brand-pink/30">
                {["#", "Produto", "Pedidos", "Qtd. Vendida", "Receita"].map((heading, idx) => (
                  <th
                    key={heading}
                    className={`px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 font-normal ${idx >= 2 ? "text-right" : "text-left"}`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.topProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center font-mono text-[11px] uppercase tracking-widest text-white/25"
                  >
                    Nenhum item vendido em pedidos confirmados neste período
                  </td>
                </tr>
              ) : (
                summary.topProducts.map((product, index) => (
                  <tr
                    key={`${product.product_id ?? "unknown"}-${product.product_name}`}
                    className="border-b border-white/5 last:border-0 hover:bg-brand-pink/4 transition-colors"
                  >
                    <td className="px-4 py-2.5 w-12">
                      <span
                        className={`font-mono text-[13px] ${
                          index === 0
                            ? "text-[#FFD700]"
                            : index === 1
                              ? "text-white/65"
                              : index === 2
                                ? "text-[#FF6B35]/80"
                                : "text-white/30"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-poppins text-[13px]">
                      {product.product_id ? (
                        <Link
                          href={`/admin/products/${product.product_id}`}
                          className="text-white/80 hover:text-brand-pink transition-colors"
                        >
                          {product.product_name}
                        </Link>
                      ) : (
                        <span className="text-white/65">{product.product_name}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] text-white/45 tabular-nums">
                      {product.orders_count}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] text-white/60 tabular-nums">
                      {product.quantity}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[13px] text-[#FFD700]/85 tabular-nums">
                      {formatAnalyticsBRL(product.revenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
