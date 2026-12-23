"use client";
/**
 * Component: DashboardClient — interface do painel principal admin com métricas, gráficos e alertas.
 *
 * Exibe indicadores de pedidos confirmados e pendentes, avaliações aguardando moderação e estoque crítico.
 *
 * Usado em: src/app/admin/(app)/page.tsx.
 */
import Link from "next/link";
import { LatestOrdersTable } from "@features/admin/components/dashboard/LatestOrdersTable";
import { LowStockAlerts } from "@features/admin/components/dashboard/LowStockAlerts";
import { MelhorEnvioCard } from "@features/admin/components/dashboard/MelhorEnvioCard";
import { MetricStrip } from "@features/admin/components/dashboard/MetricStrip";
import { SalesChart } from "@features/admin/components/dashboard/SalesChart";
import { LOW_STOCK_THRESHOLD } from "@features/admin/consts/products.const";
import type { DashboardV2Data } from "@features/admin/services/dashboard.service";

interface DashboardClientProps {
  data: DashboardV2Data;
  health: { connected: boolean; accountEmail: string | null };
}

export function DashboardClient({ data, health }: DashboardClientProps) {
  const lowStockCount = data.lowStockAlerts.length;

  return (
    <div className="flex flex-col gap-5 min-w-0">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex flex-col mb-1 mt-2 min-w-0">
          <span className="font-poppins font-black text-[32px] text-white leading-none tracking-wide uppercase">
            Dashboard
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-brand-pink-light/60 mt-2">
            {"// Serena Admin · Sistema Operacional"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {data.pendingCount > 0 && (
            <Link
              href="/admin/orders?status=pending"
              className="flex items-center gap-2 px-3 py-1.5 border border-brand-yellow/25 bg-brand-yellow/5 hover:bg-brand-yellow/10 transition-colors"
            >
              <span
                className="w-1.5 h-1.5 bg-brand-yellow animate-pulse shrink-0"
                style={{ boxShadow: "0 0 6px #FFD700" }}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-brand-yellow whitespace-nowrap">
                {data.pendingCount} {data.pendingCount === 1 ? "pedido pendente" : "pedidos pendentes"}
              </span>
            </Link>
          )}
          {data.pendingReviewsCount > 0 && (
            <Link
              href="/admin/reviews"
              className="flex items-center gap-2 px-3 py-1.5 border border-brand-pink/35 bg-brand-pink/8 hover:bg-brand-pink/15 transition-colors"
            >
              <span
                className="w-1.5 h-1.5 bg-brand-pink animate-pulse shrink-0"
                style={{ boxShadow: "0 0 6px var(--brand-pink)" }}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-brand-pink whitespace-nowrap">
                {data.pendingReviewsCount}{" "}
                {data.pendingReviewsCount === 1 ? "avaliação pendente" : "avaliações pendentes"}
              </span>
            </Link>
          )}
          {lowStockCount > 0 && (
            <Link
              href="/admin/inventory"
              className="flex items-center gap-2 px-3 py-1.5 border border-[#FF3355]/25 bg-[#FF3355]/5 hover:bg-[#FF3355]/10 transition-colors"
            >
              <span
                className="w-1.5 h-1.5 bg-[#FF3355] shrink-0"
                style={{ boxShadow: "0 0 5px #FF3355" }}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF3355]/90 whitespace-nowrap">
                {lowStockCount} estoque baixo
              </span>
            </Link>
          )}
        </div>
      </div>

      <MetricStrip
        today={data.today}
        week={data.week}
        month={data.month}
        allTime={data.allTime}
        allTimeTruncated={data.allTimeTruncated}
      />
      <SalesChart data={data.sparkline} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 min-w-0">
        <section
          className="min-w-0 bg-[#050505] border border-brand-pink/20 relative overflow-hidden shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]"
          aria-label="Últimos pedidos"
        >
          <div className="relative z-10 p-4 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
                {"// Últimos Pedidos"}
              </p>
              <Link
                href="/admin/orders"
                className="font-mono text-[11px] uppercase tracking-wider text-brand-blue/70 hover:text-brand-blue transition-colors whitespace-nowrap"
              >
                [ Ver todos ]
              </Link>
            </div>
            <LatestOrdersTable orders={data.latestOrders} />
          </div>
        </section>

        <section
          className="min-w-0 bg-[#050505] border border-brand-pink/20 relative shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] overflow-hidden"
          aria-label="Alertas de estoque"
        >
          <div className="relative z-10 p-4 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
                {"// Estoque Baixo"}
              </p>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/25 whitespace-nowrap">
                  {`< ${LOW_STOCK_THRESHOLD} un`}
                </span>
                <Link
                  href="/admin/inventory"
                  className="font-mono text-[11px] uppercase tracking-wider text-brand-blue/70 hover:text-brand-blue transition-colors whitespace-nowrap"
                >
                  [ Inventário ]
                </Link>
              </div>
            </div>
            <LowStockAlerts items={data.lowStockAlerts} />
          </div>
        </section>
      </div>

      <div className="bg-[#050505] border border-brand-pink/20 p-5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="font-mono text-[14px] uppercase tracking-[0.35em] text-white/40 shrink-0">
            {"// Melhor Envio"}
          </span>
          <MelhorEnvioCard connected={health.connected} accountEmail={health.accountEmail} />
        </div>
      </div>
    </div>
  );
}
