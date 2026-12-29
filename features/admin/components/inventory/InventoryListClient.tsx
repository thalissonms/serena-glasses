"use client";
/**
 * Component: InventoryListClient — gestão de estoque e disponibilidade inline por variante.
 *
 * Permite filtrar por busca e status (todos, sem estoque, baixo, pausados) e persistir
 * stock_quantity/in_stock diretamente via PATCH /api/admin/variants/[id].
 *
 * Usado em: src/app/admin/(app)/inventory/page.tsx.
 */
import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Warehouse, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { InventoryTableSection } from "@features/admin/components/inventory/InventoryTableSection";
import { Input } from "@features/admin/components/primitives/Input";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";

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

type StatusTab = "all" | "out" | "low" | "paused";

const TABS: { value: StatusTab; label: string; match: (v: InventoryVariant) => boolean }[] = [
  { value: "all", label: "Todos", match: () => true },
  { value: "out", label: "Sem Estoque", match: (v) => v.stock_quantity === 0 },
  { value: "low", label: "Estoque Baixo", match: (v) => v.stock_quantity > 0 && v.stock_quantity < 10 },
  { value: "paused", label: "Pausados", match: (v) => !v.in_stock },
];

export function InventoryListClient({ variants: initial }: { variants: InventoryVariant[] }) {
  const router = useRouter();
  const [variants, setVariants] = useState(initial);
  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: variants.length,
      out: variants.filter((v) => v.stock_quantity === 0).length,
      low: variants.filter((v) => v.stock_quantity > 0 && v.stock_quantity < 10).length,
      paused: variants.filter((v) => !v.in_stock).length,
    }),
    [variants],
  );

  const filtered = useMemo(() => {
    const matcher = TABS.find((t) => t.value === activeTab)!.match;
    const lower = query.trim().toLowerCase();
    return [...variants]
      .filter((v) => {
        if (!matcher(v)) return false;
        if (!lower) return true;
        return (
          v.product_name.toLowerCase().includes(lower) ||
          (v.product_code ?? "").toLowerCase().includes(lower) ||
          (v.variant_code ?? "").toLowerCase().includes(lower) ||
          v.color_name.toLowerCase().includes(lower)
        );
      })
      .sort((a, b) => a.stock_quantity - b.stock_quantity);
  }, [variants, activeTab, query]);

  const handleSaveVariant = useCallback(
    async (id: string, payload: { stock_quantity: number; in_stock: boolean }): Promise<boolean> => {
      setSavingId(id);
      try {
        const res = await fetch(`/api/admin/variants/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => null)) as { error?: string } | null;
          toast.error(json?.error ?? "Erro ao atualizar estoque");
          return false;
        }
        setVariants((prev) =>
          prev.map((v) =>
            v.id === id
              ? { ...v, stock_quantity: payload.stock_quantity, in_stock: payload.in_stock }
              : v,
          ),
        );
        toast.success("Estoque atualizado");
        router.refresh();
        return true;
      } catch {
        toast.error("Erro ao atualizar estoque");
        return false;
      } finally {
        setSavingId(null);
      }
    },
    [router],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Warehouse}
        title="Inventário"
        subtitle={`${variants.length} variante${variants.length !== 1 ? "s" : ""} monitoradas · edição rápida inline`}
      />

      {counts.out > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 border border-red-500/30 bg-red-500/5">
          <XCircle size={17} className="text-red-400 shrink-0" />
          <p className="font-mono text-[12px] text-red-400/80 uppercase tracking-wider">
            {`// ${counts.out} variante${counts.out > 1 ? "s" : ""} com estoque zerado — reposição necessária`}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total de Variantes", value: counts.all, color: "text-white/75" },
          { label: "Sem Estoque (= 0)", value: counts.out, color: "text-red-400" },
          { label: "Estoque Baixo (< 10)", value: counts.low, color: "text-[#FFD700]/80" },
          { label: "Pausados na Loja", value: counts.paused, color: "text-brand-pink" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-white/5 bg-[#0a0a0a] px-5 py-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">
              {`// ${kpi.label}`}
            </p>
            <p className={`font-mono text-2xl ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/8">
        <div className="flex items-center gap-0 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest border-b-2 transition-all -mb-px whitespace-nowrap ${
                  active
                    ? "border-brand-pink text-brand-pink"
                    : "border-transparent text-white/30 hover:text-white/50"
                }`}
              >
                {tab.label}
                <span className={`ml-2 ${active ? "text-brand-pink" : "text-white/20"}`}>
                  ({counts[tab.value]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="mb-2 w-full md:w-72">
          <Input
            placeholder="Buscar produto, cor ou código..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={14} />}
            suffix={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="pr-3 text-white/25 hover:text-white/60"
                >
                  <X size={14} />
                </button>
              ) : null
            }
          />
        </div>
      </div>

      <InventoryTableSection
        variants={filtered}
        savingId={savingId}
        onSave={handleSaveVariant}
      />

      <p className="font-mono text-[10px] text-white/15 text-center uppercase tracking-[0.3em]">
        {`// ${filtered.length} / ${variants.length} variantes exibidas`}
      </p>
    </div>
  );
}
