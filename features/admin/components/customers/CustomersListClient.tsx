/**
 * Component: CustomersListClient — listagem somente leitura de clientes com busca e KPIs.
 */
"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import {
  type CustomerSortDir,
  type CustomerSortKey,
  CustomersTableSection,
  formatCustomersBRL,
} from "@features/admin/components/customers/CustomersTableSection";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";

export interface CustomerRow {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  created_at: string | null;
  total_orders: number;
  total_spent: number;
}

export function CustomersListClient({ customers }: { customers: CustomerRow[] }) {
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<CustomerSortKey>("total_spent");
  const [sortDir, setSortDir] = useState<CustomerSortDir>("desc");

  const filtered = useMemo(() => {
    const lower = q.toLowerCase();
    const src = q
      ? customers.filter((c) => c.email.toLowerCase().includes(lower) || (c.name ?? "").toLowerCase().includes(lower))
      : customers;

    return [...src].sort((a, b) => {
      const cmp =
        sortKey === "created_at"
          ? (a.created_at ?? "").localeCompare(b.created_at ?? "")
          : a[sortKey] - b[sortKey];
      return sortDir === "desc" ? -cmp : cmp;
    });
  }, [customers, q, sortKey, sortDir]);

  function handleSort(key: CustomerSortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const totalRevenue = customers.reduce((s, c) => s + c.total_spent, 0);
  const withOrders = customers.filter((c) => c.total_orders > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Users size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Clientes</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {`// ${customers.length} clientes registrados — somente leitura`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { label: "Total Cadastros", value: customers.length.toString() },
          { label: "Com Compras", value: withOrders.toString() },
          { label: "Receita Total", value: formatCustomersBRL(totalRevenue) },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">{`// ${kpi.label}`}</p>
            <p className="font-mono text-xl text-white/80">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="BUSCAR POR EMAIL OU NOME..."
          className="w-full pl-9 pr-4 py-2.5 bg-[#050505] border border-white/8 font-mono text-[13px] text-white/70 placeholder:text-white/20 focus:outline-none focus:border-brand-pink/40 transition-all rounded-none"
        />
      </div>

      <CustomersTableSection
        customers={filtered}
        searchQuery={q}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
      />

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {`// ${filtered.length} / ${customers.length} registros — CRUD em desenvolvimento`}
      </p>
    </div>
  );
}
