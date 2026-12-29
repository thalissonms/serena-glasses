"use client";
/**
 * Component: CustomersListClient — listagem paginada de clientes derivados de pedidos com modal de histórico.
 *
 * Sincroniza busca, ordenação e página na URL e exibe KPIs calculados apenas com pedidos confirmados.
 *
 * Usado em: src/app/admin/(app)/customers/page.tsx.
 */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, Users, X } from "lucide-react";
import { CustomerHistoryModal } from "@features/admin/components/customers/CustomerHistoryModal";
import {
  type CustomerSortDir,
  type CustomerSortKey,
  CustomersTableSection,
  formatCustomersBRL,
} from "@features/admin/components/customers/CustomersTableSection";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import type { CustomerRow, CustomersListResult } from "@features/admin/types/sales.types";

interface Props {
  result: CustomersListResult;
  initialQ: string;
  sortKey: CustomerSortKey;
  sortDir: CustomerSortDir;
}

export function CustomersListClient({ result, initialQ, sortKey, sortDir }: Props) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [localQ, setLocalQ] = useState(initialQ);
  const [activeCustomer, setActiveCustomer] = useState<CustomerRow | null>(null);

  function pushQuery(next: {
    q: string;
    sort: CustomerSortKey;
    dir: CustomerSortDir;
    page: number;
  }) {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.sort !== "total_spent") params.set("sort", next.sort);
    if (next.dir !== "desc") params.set("dir", next.dir);
    if (next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    router.push(`/admin/customers${qs ? `?${qs}` : ""}`);
  }

  function handleSearchChange(value: string) {
    setLocalQ(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      pushQuery({ q: value, sort: sortKey, dir: sortDir, page: 1 });
    }, 350);
  }

  function handleSort(key: CustomerSortKey) {
    const nextDir: CustomerSortDir = key === sortKey && sortDir === "desc" ? "asc" : "desc";
    pushQuery({ q: localQ, sort: key, dir: nextDir, page: 1 });
  }

  function handleClearSearch() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLocalQ("");
    pushQuery({ q: "", sort: sortKey, dir: sortDir, page: 1 });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Clientes"
        subtitle={`${result.totalCustomersCount} comprador${result.totalCustomersCount !== 1 ? "es" : ""} únicos derivados de pedidos (inclui guest checkout)`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Total Clientes",
            value: result.totalCustomersCount.toString(),
            sub: `${result.repeatCustomersCount} recorrente${result.repeatCustomersCount !== 1 ? "s" : ""}`,
          },
          {
            label: "Com Compra Confirmada",
            value: result.confirmedCustomersCount.toString(),
            sub: "excluindo pend./cancel.",
          },
          {
            label: "Receita Confirmada",
            value: formatCustomersBRL(result.totalConfirmedRevenue),
            sub: "LTV acumulado",
          },
          {
            label: "LTV Médio",
            value: result.avgLtv > 0 ? formatCustomersBRL(result.avgLtv) : "—",
            sub: "por comprador confirmado",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-1">
              {`// ${kpi.label}`}
            </p>
            <p className="font-poppins font-bold text-xl text-white/90 tabular-nums">{kpi.value}</p>
            <p className="font-mono text-[10px] text-white/25 mt-1 uppercase tracking-wider">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
        />
        <input
          type="text"
          value={localQ}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Buscar por nome, e-mail ou telefone..."
          className="w-full pl-9 pr-9 py-2.5 bg-[#050505] border border-white/10 font-mono text-[12px] text-white/80 placeholder:text-white/25 focus:outline-none focus:border-brand-pink/40 transition-all rounded-none"
        />
        {localQ && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <CustomersTableSection
        customers={result.customers}
        searchQuery={initialQ}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
        onSelectCustomer={setActiveCustomer}
      />

      {result.totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/30">
            {`// Pág. ${result.page} / ${result.totalPages} · ${result.total} clientes`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={result.page <= 1}
              onClick={() => pushQuery({ q: localQ, sort: sortKey, dir: sortDir, page: result.page - 1 })}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-white/10 hover:border-brand-pink/40 text-white/60 hover:text-brand-pink font-mono text-[10px] uppercase tracking-wider disabled:opacity-25 transition-colors"
            >
              <ChevronLeft size={13} />
              Anterior
            </button>
            <button
              type="button"
              disabled={result.page >= result.totalPages}
              onClick={() => pushQuery({ q: localQ, sort: sortKey, dir: sortDir, page: result.page + 1 })}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-white/10 hover:border-brand-pink/40 text-white/60 hover:text-brand-pink font-mono text-[10px] uppercase tracking-wider disabled:opacity-25 transition-colors"
            >
              Próxima
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}

      <p className="font-mono text-[10px] text-white/20 text-center uppercase tracking-[0.25em]">
        {"// Clique em um cliente para ver o histórico completo de pedidos"}
      </p>

      <CustomerHistoryModal
        customer={activeCustomer}
        onClose={() => setActiveCustomer(null)}
      />
    </div>
  );
}
