/**
 * Component: ShipmentsClient — rastreamento agrupado por pedido com timeline Melhor Envio.
 */
"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, Truck } from "lucide-react";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import {
  ME_STATUS_LABELS,
  ShipmentTimelineRow,
} from "@features/admin/components/shipments/ShipmentTimelineRow";
import type { AdminShipmentEvent, OrderTimeline } from "@features/admin/types/order/shipments.types";

export type { AdminShipmentEvent, OrderTimeline };

const ALL_STATUSES = Object.keys(ME_STATUS_LABELS);

export function ShipmentsClient({ timelines }: { timelines: OrderTimeline[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return timelines.filter((t) => {
      const matchSearch = search.trim() === "" || t.order_number.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || t.last_status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [timelines, search, statusFilter]);

  const counts = useMemo(() => {
    const acc: Record<string, number> = { all: timelines.length };
    for (const t of timelines) acc[t.last_status] = (acc[t.last_status] ?? 0) + 1;
    return acc;
  }, [timelines]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Truck size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Rastreamento de Envios</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// "}{timelines.length} pedido{timelines.length !== 1 ? "s" : ""} com eventos de rastreamento
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { label: "Total", value: counts.all ?? 0, color: "text-white/60" },
          { label: "Em Trânsito", value: counts.in_transit ?? 0, color: "text-[#FFD700]" },
          { label: "Saiu p/ Entrega", value: counts.out_for_delivery ?? 0, color: "text-brand-pink" },
          { label: "Entregue", value: counts.delivered ?? 0, color: "text-emerald-400" },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">{"// "}{kpi.label}</p>
            <p className={`font-mono text-2xl ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por número do pedido..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/40 font-mono text-[13px] text-white/70 placeholder:text-white/20 outline-none transition-colors"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/40 font-mono text-[13px] text-white/50 outline-none transition-colors cursor-pointer"
          >
            <option value="all">Todos os status</option>
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{ME_STATUS_LABELS[s].label}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <AsciiEmpty message="Nenhum evento de rastreamento" description="Sem pedidos com rastreamento no filtro atual" />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((t) => <ShipmentTimelineRow key={t.order_id} timeline={t} />)}
        </div>
      )}

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {"// "}{filtered.length} pedido{filtered.length !== 1 ? "s" : ""} exibidos — clique para expandir timeline
      </p>
    </div>
  );
}
