/**
 * Component: ProductsFilterBar — barra de filtros de busca, categoria, status e flags de produtos.
 */
"use client";

import { clsx } from "clsx";
import { Search } from "lucide-react";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";

export type ProductFlagKey = "featured" | "is_new" | "is_sale" | "is_outlet";

export const PRODUCT_FLAG_CONFIG: Record<ProductFlagKey, { label: string; color: string }> = {
  featured: { label: "DESTAQUE", color: "#FFD700" },
  is_new: { label: "NOVIDADE", color: "#9B00FF" },
  is_sale: { label: "SALE", color: "#FF00B6" },
  is_outlet: { label: "OUTLET", color: "#FF7700" },
};

interface Props {
  search: string;
  categoryId: string;
  status: string;
  activeFlags: ProductFlagKey[];
  categoryOptions: { value: string; label: string }[];
  onSearchChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onToggleFlag: (flag: ProductFlagKey) => void;
}

export function ProductsFilterBar({
  search,
  categoryId,
  status,
  activeFlags,
  categoryOptions,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onToggleFlag,
}: Props) {
  return (
    <div
      className="bg-[#0a0a0a] border border-white/5 p-4 flex flex-wrap gap-3 items-end"
      style={{ boxShadow: "inset 0 0 15px rgba(255,0,182,0.05)" }}
    >
      <div className="flex-1 min-w-[180px]">
        <Input
          label="Buscar"
          placeholder="Nome ou SKU..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          prefix={<Search size={15} />}
        />
      </div>
      <div className="w-48">
        <Select label="Categoria" options={categoryOptions} value={categoryId} onValueChange={onCategoryChange} />
      </div>
      <div className="w-36">
        <Select
          label="Status"
          options={[
            { value: "all", label: "Todos" },
            { value: "active", label: "Ativos" },
            { value: "inactive", label: "Inativos" },
          ]}
          value={status}
          onValueChange={onStatusChange}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 select-none">{"// "}Flags</span>
        <div className="flex gap-1.5">
          {(Object.entries(PRODUCT_FLAG_CONFIG) as [ProductFlagKey, { label: string; color: string }][]).map(
            ([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => onToggleFlag(key)}
                className={clsx(
                  "px-3 py-2 font-mono text-[11px] uppercase tracking-widest border-2 transition-all duration-150",
                  !activeFlags.includes(key) && "border-white/10 text-white/25 hover:border-white/25",
                )}
                style={
                  activeFlags.includes(key)
                    ? {
                        color: cfg.color,
                        borderColor: `${cfg.color}60`,
                        backgroundColor: `${cfg.color}12`,
                        boxShadow: `0 0 8px ${cfg.color}30`,
                      }
                    : undefined
                }
              >
                {cfg.label}
              </button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
