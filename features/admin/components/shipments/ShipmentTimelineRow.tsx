"use client";
/**
 * Component: ShipmentTimelineRow — linha expansível de envio com link do pedido e sync individual ME.
 *
 * Exibe tracking code, status ME, contagem de eventos e botão [ SINCRONIZAR ] via API admin.
 *
 * Usado em: features/admin/components/shipments/ShipmentsClient.tsx.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { ShipmentRow } from "@features/admin/types/sales.types";
import { fmtDateTime } from "@features/admin/utils/formatDate";

export const ME_STATUS_LABELS: Record<
  string,
  { label: string; color: string; bg: string; glow: string; icon: typeof Truck }
> = {
  generated: {
    label: "Etiqueta Gerada",
    color: "text-brand-blue",
    bg: "bg-brand-blue/10 border-brand-blue/30",
    glow: "rgba(127,216,255,0.2)",
    icon: Package,
  },
  posted: {
    label: "Postado",
    color: "text-brand-pink",
    bg: "bg-brand-pink/10 border-brand-pink/30",
    glow: "rgba(255,0,182,0.2)",
    icon: Package,
  },
  in_transit: {
    label: "Em Trânsito",
    color: "text-[#FFD700]",
    bg: "bg-[#FFD700]/10 border-[#FFD700]/30",
    glow: "rgba(255,215,0,0.2)",
    icon: Truck,
  },
  out_for_delivery: {
    label: "Saiu p/ Entrega",
    color: "text-brand-pink",
    bg: "bg-brand-pink/10 border-brand-pink/30",
    glow: "rgba(255,0,182,0.2)",
    icon: MapPin,
  },
  delivered: {
    label: "Entregue",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10 border-emerald-400/30",
    glow: "rgba(52,211,153,0.2)",
    icon: CheckCircle,
  },
  canceled: {
    label: "Cancelado",
    color: "text-red-400",
    bg: "bg-red-400/10 border-red-400/30",
    glow: "rgba(248,113,113,0.2)",
    icon: XCircle,
  },
  failed: {
    label: "Falha",
    color: "text-red-400",
    bg: "bg-red-400/10 border-red-400/30",
    glow: "rgba(248,113,113,0.2)",
    icon: XCircle,
  },
  exception: {
    label: "Exceção",
    color: "text-orange-400",
    bg: "bg-orange-400/10 border-orange-400/30",
    glow: "rgba(251,146,60,0.2)",
    icon: AlertTriangle,
  },
  waiting: {
    label: "Aguardando",
    color: "text-white/50",
    bg: "bg-white/5 border-white/15",
    glow: "rgba(255,255,255,0.08)",
    icon: Clock,
  },
};

function getStatusMeta(status: string) {
  return (
    ME_STATUS_LABELS[status] ?? {
      label: status,
      color: "text-white/55",
      bg: "bg-white/5 border-white/15",
      glow: "rgba(255,255,255,0.08)",
      icon: Clock,
    }
  );
}

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border whitespace-nowrap ${meta.bg} ${meta.color}`}
    >
      <Icon size={12} />
      {meta.label}
    </span>
  );
}

export function ShipmentTimelineRow({ timeline }: { timeline: ShipmentRow }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  async function handleSync() {
    if (!timeline.me_order_id) return;
    setIsSyncing(true);
    try {
      const res = await fetch(`/api/admin/orders/${timeline.order_id}/tracking/sync`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao sincronizar rastreio");
        return;
      }
      if (!data.synced) {
        toast.info(data.message ?? "Sem novos eventos de rastreio no momento.");
      } else if (data.delivered) {
        toast.success("Pedido marcado como entregue e eventos atualizados");
      } else {
        toast.success(
          `Rastreio sincronizado (${data.events_count ?? 0} evento${data.events_count === 1 ? "" : "s"})`,
        );
      }
      router.refresh();
    } catch {
      toast.error("Falha de conexão ao sincronizar rastreio");
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <div className="border border-white/10 bg-[#050505] hover:border-brand-pink/35 transition-colors shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
      <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex flex-1 min-w-0 items-center gap-3 text-left group"
        >
          <span className={`shrink-0 transition-transform ${expanded ? "rotate-90" : ""}`}>
            <ChevronRight size={15} className="text-white/30 group-hover:text-white/65" />
          </span>
          <span className="font-mono text-[12px] text-brand-pink/85 shrink-0">
            #{timeline.order_number}
          </span>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="font-poppins text-[13px] text-white/75 truncate">
              {timeline.full_name}
            </span>
            <span className="font-mono text-[11px] text-white/30 truncate">
              {timeline.tracking_code ?? timeline.shipping_service_name ?? timeline.user_email ?? "—"}
            </span>
          </div>
          <span className="hidden sm:inline-flex shrink-0">
            <StatusBadge status={timeline.last_status} />
          </span>
          <span className="hidden md:inline font-mono text-[11px] text-white/35 shrink-0 whitespace-nowrap tabular-nums">
            {fmtDateTime(timeline.last_updated)}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/35 shrink-0 whitespace-nowrap w-16 text-right">
            {timeline.events_count} ev.
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {timeline.me_order_id && (
            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-brand-pink/35 bg-brand-pink/5 hover:bg-brand-pink/15 text-brand-pink font-mono text-[10px] uppercase tracking-wider transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
              [ {isSyncing ? "Sync..." : "Sincronizar"} ]
            </button>
          )}
          <Link
            href={`/admin/orders/${timeline.order_id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-white/10 hover:border-brand-blue/40 text-white/50 hover:text-brand-blue font-mono text-[10px] uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <ExternalLink size={12} />
            Pedido
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-4 border-t border-white/10">
          <div className="flex flex-wrap gap-x-6 gap-y-1 pt-3 pb-2 font-mono text-[11px] text-white/40 border-b border-white/5">
            <span>ME Status: {timeline.me_status ?? "—"}</span>
            <span>Rastreio: {timeline.tracking_code ?? "—"}</span>
            <span>Transportadora: {timeline.tracking_carrier ?? timeline.shipping_service_name ?? "—"}</span>
            <span>ME ID: {timeline.me_order_id ?? "—"}</span>
          </div>

          {timeline.events.length === 0 ? (
            <div className="py-5 text-center font-mono text-[11px] uppercase tracking-widest text-white/25">
              {"// Nenhum evento de rastreio registrado ainda"}
            </div>
          ) : (
            <div className="ml-2 mt-4 flex flex-col gap-0">
              {timeline.events.map((evt, i) => {
                const meta = getStatusMeta(evt.me_status);
                const Icon = meta.icon;
                const isLast = i === timeline.events.length - 1;
                return (
                  <div key={evt.id} className="relative flex gap-4">
                    {!isLast && <span className="absolute left-3 top-5 bottom-0 w-px bg-white/10" />}
                    <div
                      className="relative z-10 shrink-0 flex items-center justify-center w-6 h-6 mt-1.5 border border-white/15 bg-[#050505]"
                      style={{ boxShadow: isLast ? `0 0 8px ${meta.glow}` : "none" }}
                    >
                      <Icon size={13} className={meta.color} />
                    </div>
                    <div className="flex-1 min-w-0 pb-4">
                      <div className="flex flex-wrap items-center gap-3 mb-1">
                        <StatusBadge status={evt.me_status} />
                        <span className="font-mono text-[11px] text-white/30">
                          {fmtDateTime(evt.created_at)}
                        </span>
                      </div>
                      {evt.message && (
                        <p className="font-mono text-[12px] text-white/55 leading-relaxed">
                          {evt.message}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
