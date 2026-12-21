/**
 * Component: CustomersTableSection — tabela ordenável de clientes e gastos no admin.
 */
"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { CustomerRow } from "@features/admin/components/customers/CustomersListClient";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { fmtDate } from "@features/admin/utils/formatDate";

export type CustomerSortKey = "total_spent" | "total_orders" | "created_at";
export type CustomerSortDir = "asc" | "desc";

export function formatCustomersBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const COLS: { label: string; sortKey?: CustomerSortKey }[] = [
  { label: "NOME" },
  { label: "EMAIL" },
  { label: "TELEFONE" },
  { label: "PEDIDOS", sortKey: "total_orders" },
  { label: "GASTO TOTAL", sortKey: "total_spent" },
  { label: "CADASTRO", sortKey: "created_at" },
];

export function CustomersTableSection({
  customers,
  searchQuery,
  sortKey,
  sortDir,
  onSort,
}: {
  customers: CustomerRow[];
  searchQuery: string;
  sortKey: CustomerSortKey;
  sortDir: CustomerSortDir;
  onSort: (key: CustomerSortKey) => void;
}) {
  return (
    <div className="border border-white/5 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#000000] border-b border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
            {COLS.map((col) => (
              <th
                key={col.label}
                onClick={col.sortKey ? () => onSort(col.sortKey!) : undefined}
                className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 font-normal border-b border-white/5 text-left ${
                  col.sortKey ? "cursor-pointer hover:text-white/50 select-none" : ""
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {col.sortKey &&
                    (col.sortKey !== sortKey ? (
                      <ArrowUpDown size={12} className="text-white/20" />
                    ) : sortDir === "desc" ? (
                      <ArrowDown size={12} className="text-brand-pink" />
                    ) : (
                      <ArrowUp size={12} className="text-brand-pink" />
                    ))}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {customers.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <AsciiEmpty
                  message="Nenhum cliente encontrado"
                  description={searchQuery ? "Sem resultados para o termo buscado" : undefined}
                />
              </td>
            </tr>
          ) : (
            customers.map((c) => (
              <tr key={c.id} className="border-b border-white/3 bg-[#050505] transition-colors hover:bg-brand-pink/4">
                <td className="px-4 py-3 font-mono text-[13px] text-white/60">
                  {c.name ?? <span className="text-white/20">—</span>}
                </td>
                <td className="px-4 py-3 font-mono text-[13px] text-brand-pink/60">{c.email}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-white/35">{c.phone ?? "—"}</td>
                <td className="px-4 py-3 text-center font-mono text-[13px]">
                  <span className={c.total_orders > 0 ? "text-brand-pink" : "text-white/20"}>{c.total_orders}</span>
                </td>
                <td className="px-4 py-3 font-mono text-[13px]">
                  <span className={c.total_spent > 0 ? "text-[#FFD700]/80" : "text-white/20"}>
                    {c.total_spent > 0 ? formatCustomersBRL(c.total_spent) : "—"}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[12px] text-white/30">{fmtDate(c.created_at)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
