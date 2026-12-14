/**
 * Component: InventoryListClient — alertas de estoque baixo e zerado com filtros por faixa.
 */
"use client";

import { useMemo, useState } from "react";
import { Warehouse, XCircle } from "lucide-react";
import { InventoryTableSection } from "@features/admin/components/inventory/InventoryTableSection";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";

export interface InventoryVariant {
  id: string;
  product_id: string;
  product_name: string;
  product_code: string | null;
  variant_code: string | null;
  color_name: string;
  color_hex: string;
  stock_quantity: number;
  in_stock: boolean | null;
}

type Tab = "all" | "low" | "critical";

const TABS: { value: Tab; label: string; threshold: (q: number) => boolean }[] = [
  { value: "all", label: "Todos < 10", threshold: (q) => q < 10 },
  { value: "low", label: "Baixo < 5", threshold: (q) => q > 0 && q < 5 },
  { value: "critical", label: "Crítico = 0", threshold: (q) => q === 0 },
];

export function InventoryListClient({ variants }: { variants: InventoryVariant[] }) {
  const [activeTab, setActiveTab] = useState<Tab>("all");

  const filtered = useMemo(() => {
    const threshold = TABS.find((t) => t.value === activeTab)!.threshold;
    return [...variants].filter((v) => threshold(v.stock_quantity)).sort((a, b) => a.stock_quantity - b.stock_quantity);
  }, [variants, activeTab]);

  const counts = useMemo(
    () => ({
      all: variants.length,
      low: variants.filter((v) => v.stock_quantity > 0 && v.stock_quantity < 5).length,
      critical: variants.filter((v) => v.stock_quantity === 0).length,
    }),
    [variants],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Warehouse size={18} className="text-brand-pink" />
          <h1 className="font-poppins font-black text-2xl text-white tracking-wide">Inventário</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// "}{variants.length} variantes com estoque abaixo de 10 unidades
        </p>
      </div>

      {counts.critical > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 border border-red-500/30 bg-red-500/5">
          <XCircle size={17} className="text-red-400 shrink-0" />
          <p className="font-mono text-[12px] text-red-400/80 uppercase tracking-wider">
            {"// "}{counts.critical} variante{counts.critical > 1 ? "s" : ""} com estoque zerado — reposição necessária
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { label: "Estoque < 10", value: counts.all, color: "text-[#FFD700]/80" },
          { label: "Estoque < 5", value: counts.low, color: "text-brand-pink" },
          { label: "Estoque = 0", value: counts.critical, color: "text-red-400" },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-white/5 bg-[#0a0a0a] px-5 py-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">{"// "}{kpi.label}</p>
            <p className={`font-mono text-2xl ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-0 border-b border-white/8">
        {TABS.map((tab) => {
          const active = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest border-b-2 transition-all -mb-px ${
                active ? "border-brand-pink text-brand-pink" : "border-transparent text-white/30 hover:text-white/50"
              }`}
            >
              {tab.label}
              <span className={`ml-2 ${active ? "text-brand-pink" : "text-white/20"}`}>({counts[tab.value]})</span>
            </button>
          );
        })}
      </div>

      <InventoryTableSection variants={filtered} />

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {"// "}{filtered.length} variantes exibidas — ações de reposição em desenvolvimento
      </p>
    </div>
  );
}
