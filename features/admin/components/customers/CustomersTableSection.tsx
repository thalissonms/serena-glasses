"use client";
/**
 * Component: CustomersTableSection — tabela ordenável de clientes derivados de pedidos no admin.
 *
 * Exibe LTV e ticket médio apenas de pedidos confirmados e abre modal de histórico ao clicar na linha.
 *
 * Usado em: features/admin/components/customers/CustomersListClient.tsx.
 */
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import type { CustomerRow } from "@features/admin/types/sales.types";
import { fmtDate } from "@features/admin/utils/formatDate";

export type CustomerSortKey = "total_spent" | "confirmed_orders" | "last_order_at";
export type CustomerSortDir = "asc" | "desc";

export function formatCustomersBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const COLS: Array<{ label: string; sortKey?: CustomerSortKey; align?: "right" }> = [
  { label: "CLIENTE" },
  { label: "TELEFONE" },
  { label: "PED. CONF. / TOTAL", sortKey: "confirmed_orders", align: "right" },
  { label: "LTV CONFIRMADO", sortKey: "total_spent", align: "right" },
  { label: "TICKET MÉDIO", align: "right" },
  { label: "ÚLTIMO PEDIDO", sortKey: "last_order_at", align: "right" },
];

export function CustomersTableSection({
  customers,
  searchQuery,
  sortKey,
  sortDir,
  onSort,
  onSelectCustomer,
}: {
  customers: CustomerRow[];
  searchQuery: string;
  sortKey: CustomerSortKey;
  sortDir: CustomerSortDir;
  onSort: (key: CustomerSortKey) => void;
  onSelectCustomer: (customer: CustomerRow) => void;
}) {
  return (
    <div className="border border-white/10 overflow-x-auto bg-[#050505]">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#000000] border-b border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
            {COLS.map((col) => (
              <th
                key={col.label}
                onClick={col.sortKey ? () => onSort(col.sortKey!) : undefined}
                className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 font-normal whitespace-nowrap ${
                  col.align === "right" ? "text-right" : "text-left"
                } ${col.sortKey ? "cursor-pointer hover:text-white/70 select-none" : ""}`}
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
            customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => onSelectCustomer(customer)}
                className="border-b border-white/5 last:border-0 bg-[#050505] transition-colors hover:bg-brand-pink/5 cursor-pointer"
              >
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-poppins text-[13px] text-white/80 font-medium truncate max-w-[220px]">
                      {customer.name ?? "Sem nome"}
                    </span>
                    <span className="font-mono text-[11px] text-brand-pink/70 truncate max-w-[220px]">
                      {customer.email}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[12px] text-white/45 whitespace-nowrap">
                  {customer.phone ?? "—"}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                  <span className={customer.confirmed_orders > 0 ? "text-brand-pink" : "text-white/30"}>
                    {customer.confirmed_orders}
                  </span>
                  <span className="text-white/25"> / {customer.total_orders}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-[13px] tabular-nums whitespace-nowrap">
                  <span className={customer.total_spent > 0 ? "text-[#FFD700]/85" : "text-white/25"}>
                    {customer.total_spent > 0 ? formatCustomersBRL(customer.total_spent) : "—"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-[12px] text-white/55 tabular-nums whitespace-nowrap">
                  {customer.avg_order_value > 0 ? formatCustomersBRL(customer.avg_order_value) : "—"}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[12px] text-white/40 whitespace-nowrap tabular-nums">
                  {fmtDate(customer.last_order_at)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
