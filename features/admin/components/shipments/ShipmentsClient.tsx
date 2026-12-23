"use client";
/**
 * Component: ShipmentsClient — rastreamento agrupado por pedido com sincronização individual ME.
 *
 * Filtra por número do pedido, nome, e-mail, código de rastreio e status logístico.
 *
 * Usado em: src/app/admin/(app)/shipments/page.tsx.
 */
import { useMemo, useState } from "react";
import { ChevronDown, Search, Truck } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import {
  ME_STATUS_LABELS,
  ShipmentTimelineRow,
} from "@features/admin/components/shipments/ShipmentTimelineRow";
import type { ShipmentRow } from "@features/admin/types/sales.types";

const ALL_STATUSES = Object.keys(ME_STATUS_LABELS);

export function ShipmentsClient({ timelines }: { timelines: ShipmentRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return timelines.filter((t) => {
      const matchSearch =
        term === "" ||
        t.order_number.toLowerCase().includes(term) ||
        t.full_name.toLowerCase().includes(term) ||
        (t.user_email ?? "").toLowerCase().includes(term) ||
        (t.tracking_code ?? "").toLowerCase().includes(term);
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
      <PageHeader
        icon={Truck}
        title="Envios & Rastreio"
        subtitle={`${timelines.length} pedido${timelines.length !== 1 ? "s" : ""} com etiqueta ME ou código de rastreio`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total", value: counts.all ?? 0, color: "text-white/80" },
          {
            label: "Aguard. / Postado",
            value: (counts.waiting ?? 0) + (counts.generated ?? 0) + (counts.posted ?? 0),
            color: "text-brand-blue",
          },
          {
            label: "Em Trânsito / Entrega",
            value: (counts.in_transit ?? 0) + (counts.out_for_delivery ?? 0),
            color: "text-[#FFD700]",
          },
          { label: "Entregue", value: counts.delivered ?? 0, color: "text-emerald-400" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-1">
              {`// ${kpi.label}`}
            </p>
            <p className={`font-poppins font-bold text-2xl tabular-nums ${kpi.color}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Buscar pedido, cliente, e-mail ou rastreio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/40 font-mono text-[12px] text-white/80 placeholder:text-white/25 outline-none transition-colors rounded-none"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/40 font-mono text-[12px] text-white/65 outline-none transition-colors cursor-pointer rounded-none"
          >
            <option value="all">Todos os status</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ME_STATUS_LABELS[s].label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <AsciiEmpty
          message="Nenhum envio encontrado"
          description="Sem pedidos com etiqueta ou rastreio no filtro atual"
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((t) => (
            <ShipmentTimelineRow key={t.order_id} timeline={t} />
          ))}
        </div>
      )}

      <p className="font-mono text-[10px] text-white/20 text-center uppercase tracking-[0.25em]">
        {`// ${filtered.length} envio${filtered.length !== 1 ? "s" : ""} exibido${filtered.length !== 1 ? "s" : ""} — clique na linha para expandir eventos`}
      </p>
    </div>
  );
}
