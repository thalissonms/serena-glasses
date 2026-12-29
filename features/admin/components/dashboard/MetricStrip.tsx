"use client";
/**
 * Component: MetricStrip — faixa de 4 métricas do dashboard separando confirmados e pendentes.
 *
 * Alterna entre Hoje, 7 dias, 30 dias e Total usando os buckets pré-computados no servidor.
 *
 * Usado em: features/admin/components/dashboard/DashboardClient.tsx.
 */
import { useState } from "react";
import { DollarSign, ShoppingCart, TrendingUp, Users } from "lucide-react";
import type { TimeRangeMetrics } from "@features/admin/services/dashboard.service";
import { formatPrice } from "@features/products/utils/formatPrice";

type Range = "today" | "week" | "month" | "allTime";

const RANGES: Array<{ key: Range; label: string }> = [
  { key: "today", label: "Hoje" },
  { key: "week", label: "7 dias" },
  { key: "month", label: "30 dias" },
  { key: "allTime", label: "Total" },
];

interface Props {
  today: TimeRangeMetrics;
  week: TimeRangeMetrics;
  month: TimeRangeMetrics;
  allTime: TimeRangeMetrics;
  allTimeTruncated?: boolean;
}

export function MetricStrip({ today, week, month, allTime, allTimeTruncated = false }: Props) {
  const [range, setRange] = useState<Range>("month");

  const data: Record<Range, TimeRangeMetrics> = { today, week, month, allTime };
  const current = data[range];
  const pendingSuffix =
    current.pendingOrders > 0
      ? ` · ${current.pendingOrders} pend.`
      : "";
  const capNote = range === "allTime" && allTimeTruncated ? " (últ. 5k)" : "";

  const metrics = [
    {
      label: "Receita Confirmada",
      value: formatPrice(current.revenue),
      sub: `${current.orders} confirmado${current.orders !== 1 ? "s" : ""}${capNote}`,
      icon: DollarSign,
      accent: "var(--brand-success)",
    },
    {
      label: "Pedidos Confirmados",
      value: current.orders.toString(),
      sub:
        current.orders > 0
          ? `pagos/enviados${pendingSuffix}`
          : current.pendingOrders > 0
            ? `${current.pendingOrders} pendente${current.pendingOrders !== 1 ? "s" : ""}`
            : "sem confirmados",
      icon: ShoppingCart,
      accent: "var(--brand-pink)",
    },
    {
      label: "Ticket Médio",
      value: current.aov > 0 ? formatPrice(current.aov) : "—",
      sub: "por pedido confirmado",
      icon: TrendingUp,
      accent: "var(--brand-warning)",
    },
    {
      label: "Clientes",
      value: current.customers.toString(),
      sub: "compradores confirmados",
      icon: Users,
      accent: "var(--brand-danger)",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {RANGES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setRange(key)}
            className={[
              "px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] border transition-all duration-150 rounded-none",
              range === key
                ? "border-brand-pink/60 text-brand-pink bg-brand-pink/8 shadow-[inset_0_0_15px_rgba(255,0,182,0.1)]"
                : "border-white/10 text-white/35 hover:border-white/25 hover:text-white/60 cursor-pointer bg-transparent",
            ].join(" ")}
          >
            [ {label} ]
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="bg-[#050505] p-5 relative overflow-hidden transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px rounded-none"
            style={{ border: `1px solid ${accent}66`, boxShadow: `inset 0 0 15px ${accent}0d` }}
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.025]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 2px)",
                backgroundSize: "100% 4px",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
                  {label}
                </span>
                <Icon size={20} strokeWidth={2.2} style={{ color: accent, opacity: 0.85 }} />
              </div>
              <span className="font-poppins font-bold text-[24px] leading-none text-white tabular-nums">
                {value}
              </span>
              <span className="font-mono text-[11px] text-white/35 uppercase tracking-wider">
                {`// ${sub}`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
