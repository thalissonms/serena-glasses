/**
 * Component: ShipmentTimelineRow — linha expansível de histórico de rastreio por pedido no admin.
 */
"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle, ChevronRight, Clock, MapPin, Package, Truck, XCircle } from "lucide-react";
import type { OrderTimeline } from "@features/admin/types/order/shipments.types";
import { fmtDateTime } from "@features/admin/utils/formatDate";

export const ME_STATUS_LABELS: Record<
  string,
  { label: string; color: string; bg: string; glow: string; icon: typeof Truck }
> = {
  posted: { label: "Postado", color: "text-brand-pink", bg: "bg-brand-pink/10 border-brand-pink/30", glow: "rgba(255,0,182,0.2)", icon: Package },
  in_transit: { label: "Em Trânsito", color: "text-[#FFD700]", bg: "bg-[#FFD700]/10 border-[#FFD700]/30", glow: "rgba(255,215,0,0.2)", icon: Truck },
  out_for_delivery: { label: "Saiu p/ Entrega", color: "text-brand-pink", bg: "bg-brand-pink/10 border-brand-pink/30", glow: "rgba(255,0,182,0.2)", icon: MapPin },
  delivered: { label: "Entregue", color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/30", glow: "rgba(52,211,153,0.2)", icon: CheckCircle },
  failed: { label: "Falha", color: "text-red-400", bg: "bg-red-400/10 border-red-400/30", glow: "rgba(248,113,113,0.2)", icon: XCircle },
  exception: { label: "Exceção", color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/30", glow: "rgba(251,146,60,0.2)", icon: AlertTriangle },
  waiting: { label: "Aguardando", color: "text-white/40", bg: "bg-white/5 border-white/10", glow: "rgba(255,255,255,0.08)", icon: Clock },
};

function getStatusMeta(status: string) {
  return (
    ME_STATUS_LABELS[status] ?? {
      label: status,
      color: "text-white/50",
      bg: "bg-white/5 border-white/10",
      glow: "rgba(255,255,255,0.08)",
      icon: Clock,
    }
  );
}

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest border ${meta.bg} ${meta.color}`}>
      <Icon size={12} />
      {meta.label}
    </span>
  );
}

export function ShipmentTimelineRow({ timeline }: { timeline: OrderTimeline }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-white/5 bg-[#050505] hover:border-brand-pink/30 transition-colors shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-4 px-5 py-3.5 text-left hover:bg-white/2 transition-colors group"
      >
        <span className={`shrink-0 transition-transform ${expanded ? "rotate-90" : ""}`}>
          <ChevronRight size={16} className="text-white/25 group-hover:text-white/50" />
        </span>
        <span className="font-mono text-[13px] text-brand-pink/70 shrink-0 w-28">#{timeline.order_number}</span>
        <span className="font-mono text-[12px] text-white/30 flex-1 min-w-0 truncate">{timeline.user_email ?? "—"}</span>
        <span className="shrink-0"><StatusBadge status={timeline.last_status} /></span>
        <span className="font-mono text-[11px] text-white/20 shrink-0">{fmtDateTime(timeline.last_updated)}</span>
        <span className="font-mono text-[11px] text-white/20 shrink-0 w-16 text-right">
          {timeline.events.length} evento{timeline.events.length !== 1 ? "s" : ""}
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-4 border-t border-white/5">
          <div className="ml-4 mt-3 flex flex-col gap-0">
            {timeline.events.map((evt, i) => {
              const meta = getStatusMeta(evt.me_status);
              const Icon = meta.icon;
              const isLast = i === timeline.events.length - 1;
              return (
                <div key={evt.id} className="relative flex gap-4">
                  {!isLast && <span className="absolute left-3 top-5 bottom-0 w-px bg-white/6" />}
                  <div
                    className="relative z-10 shrink-0 flex items-center justify-center w-6 h-6 mt-1.5 border border-white/10 bg-[#050505]"
                    style={{ boxShadow: isLast ? `0 0 8px ${meta.glow}` : "none" }}
                  >
                    <Icon size={13} className={meta.color} />
                  </div>
                  <div className="flex-1 min-w-0 pb-4">
                    <div className="flex items-center gap-3 mb-1">
                      <StatusBadge status={evt.me_status} />
                      <span className="font-mono text-[11px] text-white/20">{fmtDateTime(evt.created_at)}</span>
                    </div>
                    {evt.message && <p className="font-mono text-[12px] text-white/40 leading-relaxed">{evt.message}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
