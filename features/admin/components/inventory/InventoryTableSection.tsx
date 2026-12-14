/**
 * Component: InventoryTableSection — tabela de variantes com estoque baixo ou zerado.
 */
"use client";

import { AlertTriangle, Package, XCircle } from "lucide-react";
import type { InventoryVariant } from "@features/admin/components/inventory/InventoryListClient";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";

function StockBadge({ qty }: { qty: number }) {
  if (qty === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] border border-red-500/30 bg-red-500/8 text-red-400">
        <XCircle size={12} />ZERADO
      </span>
    );
  }
  if (qty < 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] border border-brand-pink/30 bg-brand-pink/8 text-brand-pink">
        <AlertTriangle size={12} />CRÍTICO
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 font-mono text-[11px] border border-[#FFD700]/30 bg-[#FFD700]/8 text-[#FFD700]">
      {"// "}BAIXO
    </span>
  );
}

export function InventoryTableSection({ variants }: { variants: InventoryVariant[] }) {
  return (
    <div className="border border-white/5 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
            {["CÓDIGO", "PRODUTO", "COR", "ESTOQUE", "STATUS LOJA", "AÇÃO"].map((label) => (
              <th key={label} className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 font-normal border-b border-white/5 text-left">
                {"// "}{label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {variants.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <AsciiEmpty message="Nenhuma variante nesta categoria" description="Estoque saudável neste filtro" />
              </td>
            </tr>
          ) : (
            variants.map((v) => (
              <tr key={v.id} className={`border-b border-white/3 bg-[#0a0a0a] transition-colors ${v.stock_quantity === 0 ? "hover:bg-red-500/4" : "hover:bg-brand-pink/4"}`}>
                <td className="px-4 py-3 font-mono text-[12px] text-brand-pink/50">
                  {"// "}{v.variant_code ?? `${v.product_code ?? "—"}-${v.color_name.slice(0, 3).toUpperCase()}`}
                </td>
                <td className="px-4 py-3 font-mono text-[13px] text-white/60">{v.product_name}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border border-white/10 shrink-0" style={{ backgroundColor: v.color_hex }} />
                    <span className="font-mono text-[12px] text-white/40">{"// "}{v.color_name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-lg font-bold ${v.stock_quantity === 0 ? "text-red-400" : v.stock_quantity < 3 ? "text-brand-pink" : "text-[#FFD700]"}`}>
                      {v.stock_quantity}
                    </span>
                    <StockBadge qty={v.stock_quantity} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`font-mono text-[11px] uppercase tracking-widest ${v.in_stock ? "text-emerald-400/70" : "text-red-400/50"}`}>
                    {v.in_stock ? "Ativo" : "Pausado"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="relative group/restock">
                    <button type="button" disabled className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-white/15 border border-white/5 bg-white/2 cursor-not-allowed">
                      <Package size={13} />Repor
                    </button>
                    <div className="absolute bottom-full left-0 mb-2 px-2 py-1 bg-[#0a0a0a] border border-white/10 font-mono text-[10px] text-white/50 whitespace-nowrap opacity-0 group-hover/restock:opacity-100 transition-opacity pointer-events-none z-10">
                      {"// "}Gestão de reposição em breve
                    </div>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
