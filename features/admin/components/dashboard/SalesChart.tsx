"use client";
/**
 * Component: SalesChart — gráfico de barras SVG de receita confirmada dos últimos 30 dias.
 *
 * Renderiza o sparkline pré-computado no servidor com hover interativo e zero bibliotecas externas.
 *
 * Usado em: features/admin/components/dashboard/DashboardClient.tsx.
 */
import { useState } from "react";
import type { SparklinePoint } from "@features/admin/services/dashboard.service";
import { formatPrice } from "@features/products/utils/formatPrice";

interface Props {
  data: SparklinePoint[];
}

function formatLabel(iso: string) {
  const [, month, day] = iso.split("-");
  return `${day}/${month}`;
}

export function SalesChart({ data }: Props) {
  const [hovered, setHovered] = useState<SparklinePoint | null>(null);

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const hasData = data.some((d) => d.revenue > 0);
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);

  return (
    <div className="bg-[#050505] border border-white/10 p-5 relative overflow-hidden shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
              {"// Receita Confirmada — Últimos 30 dias"}
            </p>
            {hasData && (
              <span className="flex flex-col font-poppins font-bold text-xl text-white mt-1 tabular-nums">
                <span className="font-mono text-[11px] text-white/30 uppercase tracking-wider">
                  {hovered ? formatLabel(hovered.date) : "total 30d"}
                </span>
                {hovered ? formatPrice(hovered.revenue) : formatPrice(totalRevenue)}
              </span>
            )}
          </div>
          <span className="font-mono font-bold text-[10px] tracking-wider text-brand-pink/70 border border-brand-pink/25 px-2 py-0.5 uppercase">
            30d
          </span>
        </div>

        {!hasData ? (
          <div className="h-24 flex items-center justify-center">
            <p className="font-mono text-[11px] uppercase tracking-widest text-white/20">
              Sem dados de receita confirmada
            </p>
          </div>
        ) : (
          <div className="flex items-end gap-px h-24">
            {data.map((point) => {
              const pct = maxRevenue > 0 ? (point.revenue / maxRevenue) * 100 : 0;
              const isActive = hovered?.date === point.date;
              return (
                <div
                  key={point.date}
                  className="flex-1 h-full flex flex-col justify-end cursor-default"
                  onMouseEnter={() => setHovered(point)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div
                    className="w-full transition-all duration-150"
                    style={{
                      height: `${Math.max(pct, point.revenue > 0 ? 2 : 0)}%`,
                      background:
                        point.revenue > 0
                          ? isActive
                            ? "linear-gradient(to top, var(--brand-pink), #FF88E0)"
                            : "linear-gradient(to top, color-mix(in srgb, var(--brand-pink) 80%, transparent), color-mix(in srgb, var(--brand-pink) 40%, transparent))"
                          : "rgba(255,255,255,0.04)",
                      borderTop:
                        isActive && point.revenue > 0
                          ? "1px solid var(--brand-pink)"
                          : "none",
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-between mt-2">
          <span className="font-mono text-[10px] text-white/30">
            {data[0] ? formatLabel(data[0].date) : ""}
          </span>
          <span className="font-mono text-[10px] text-white/30">
            {data[data.length - 1] ? formatLabel(data[data.length - 1].date) : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
