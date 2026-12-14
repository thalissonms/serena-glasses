/**
 * Component: AnalyticsClient — dashboard de analytics com KPIs, gráfico diário e top produtos.
 */
"use client";

import { BarChart2, DollarSign, MousePointerClick, ShoppingBag, TrendingUp } from "lucide-react";
import {
  type DayRevenue,
  formatAnalyticsBRL,
  MOCK_TOP_PRODUCTS,
  RevenueBar,
} from "@features/admin/components/analytics/analyticsParts";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";

export type { DayRevenue };

interface Props {
  dailyRevenue: DayRevenue[];
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
}

export function AnalyticsClient({ dailyRevenue, totalRevenue, totalOrders, avgOrderValue }: Props) {
  const maxRevenue = Math.max(...dailyRevenue.map((d) => d.revenue), 1);

  const kpis = [
    { label: "Receita 30d", value: formatAnalyticsBRL(totalRevenue), icon: DollarSign, color: "text-[#FFD700]", border: "border-[#FFD700]/20", glow: "shadow-[0_0_20px_rgba(255,215,0,0.08)]" },
    { label: "Pedidos 30d", value: totalOrders.toString(), icon: ShoppingBag, color: "text-brand-pink", border: "border-brand-pink/20", glow: "shadow-[0_0_20px_rgba(255,0,182,0.08)]" },
    { label: "Ticket Médio", value: avgOrderValue > 0 ? formatAnalyticsBRL(avgOrderValue) : "—", icon: TrendingUp, color: "text-brand-pink", border: "border-brand-pink/20", glow: "shadow-[0_0_20px_rgba(255,0,182,0.08)]" },
    { label: "Conversão", value: "—", icon: MousePointerClick, color: "text-white/25", border: "border-white/8", glow: "", scaffold: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <BarChart2 size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Analytics</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// Últimos 30 dias — UI completa de analytics em desenvolvimento"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`border ${kpi.border} bg-[#050505] px-5 py-4 ${kpi.glow} shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]`}>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mb-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">{`// ${kpi.label}`}</p>
                <Icon size={16} className={kpi.color} />
              </div>
              <p className={`font-mono text-xl ${kpi.color}`}>{kpi.value}</p>
              {kpi.scaffold && <p className="font-mono text-[9px] text-white/20 mt-1 uppercase tracking-wider">requer pixel/GA</p>}
            </div>
          );
        })}
      </div>

      <div className="border border-white/5 bg-[#050505] p-5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">{"// Receita Diária — Últimos 30 Dias"}</p>
          <span className="font-mono text-[10px] text-white/20 uppercase tracking-widest">hover para detalhes</span>
        </div>
        {dailyRevenue.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">Sem dados de receita no período</span>
          </div>
        ) : (
          <div className="flex items-end gap-px overflow-hidden" style={{ height: "100px" }}>
            {dailyRevenue.map((day) => <RevenueBar key={day.day} day={day} revenue={day.revenue} maxRevenue={maxRevenue} />)}
          </div>
        )}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mt-6 pt-3 border-t border-white/5">
          <div className="flex items-center gap-4">
            {[
              { color: "var(--brand-pink)", label: "> 80% do pico" },
              { color: "#7FD8FF", label: "> 40% do pico" },
              { color: "#FFD700", label: "< 40% do pico" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5" style={{ backgroundColor: l.color }} />
                <span className="font-mono text-[10px] text-white/25">{l.label}</span>
              </div>
            ))}
          </div>
          <span className="font-mono text-[10px] text-white/20">Total: {formatAnalyticsBRL(totalRevenue)}</span>
        </div>
      </div>

      <div className="border border-white/5 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="px-5 py-3 border-b border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">{"// Top 10 Produtos por Receita"}</p>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest border border-[#FFD700]/20 text-[#FFD700]/50">dados de demonstração</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#050505] border-b border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
                {["#", "Produto", "SKU", "Receita", "Qtd. Vendida"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/20 font-normal border-b border-white/5 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_TOP_PRODUCTS.map((p, i) => (
                <tr key={p.sku} className="border-b border-white/3 bg-[#050505] transition-colors hover:bg-brand-pink/3">
                  <td className="px-4 py-2.5">
                    <span className={`font-mono text-[13px] ${i === 0 ? "text-[#FFD700]" : i === 1 ? "text-white/50" : i === 2 ? "text-[#FF6B35]/70" : "text-white/20"}`}>{i + 1}</span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[13px] text-white/60">{p.name}</td>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-brand-pink/40">{p.sku}</td>
                  <td className="px-4 py-2.5 font-mono text-[13px] text-[#FFD700]/70">{formatAnalyticsBRL(p.revenue)}</td>
                  <td className="px-4 py-2.5 font-mono text-[13px] text-white/40">{p.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-white/5 bg-[#050505] p-8 flex flex-col items-center gap-4">
        <MousePointerClick size={28} className="text-white/10" />
        <p className="font-mono text-[12px] uppercase tracking-[0.3em] text-white/20">{"// Taxa de Conversão & Funil"}</p>
        <p className="font-mono text-[11px] text-white/12 text-center max-w-xs">
          Requer integração com pixel de rastreamento (Meta, GA4 ou TikTok). Configure em Admin → Configurações → Pixels.
        </p>
        <span
          className="inline-flex items-center gap-2 px-3 py-1.5 border border-brand-pink/20 font-mono text-[10px] uppercase tracking-[0.25em]"
          style={{ background: "linear-gradient(90deg, var(--brand-pink), #7FD8FF, #FFD700)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
        >
          Em Desenvolvimento
        </span>
      </div>
    </div>
  );
}
