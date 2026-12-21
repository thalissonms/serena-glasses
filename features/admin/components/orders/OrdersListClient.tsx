/**
 * Component: OrdersListClient — listagem filtrável de pedidos com paginação e seleção em lote.
 */
"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { OrdersFilterBar } from "@features/admin/components/orders/OrdersFilterBar";
import { OrdersTable } from "@features/admin/components/orders/OrdersTable";
import { Badge } from "@features/admin/components/primitives/Badge";
import type { OrdersListResult } from "@features/admin/services/ordersList.service";

interface Props {
  result: OrdersListResult;
  initialQ: string;
  initialStatus: string;
  initialFrom: string;
  initialTo: string;
  currentPage: number;
}

export function OrdersListClient({
  result,
  initialQ,
  initialStatus,
  initialFrom,
  initialTo,
  currentPage,
}: Props) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [localQ, setLocalQ] = useState(initialQ);
  const [dateRange, setDateRange] = useState({ from: initialFrom, to: initialTo });
  const [paymentFilter, setPaymentFilter] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  function buildAndPush(opts: { q: string; status: string; from: string; to: string; page: number }) {
    const params = new URLSearchParams();
    if (opts.q) params.set("q", opts.q);
    if (opts.status) params.set("status", opts.status);
    if (opts.from) params.set("from", opts.from);
    if (opts.to) params.set("to", opts.to);
    if (opts.page > 1) params.set("page", String(opts.page));
    const qs = params.toString();
    router.push(`/admin/orders${qs ? `?${qs}` : ""}`);
  }

  function handleQChange(value: string) {
    setLocalQ(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      buildAndPush({ q: value, status: initialStatus, from: dateRange.from, to: dateRange.to, page: 1 });
    }, 400);
  }

  function handleDateChange(range: { from: string; to: string }) {
    setDateRange(range);
    buildAndPush({ q: localQ, status: initialStatus, from: range.from, to: range.to, page: 1 });
  }

  function handleStatusClick(status: string) {
    const next = status === initialStatus ? "" : status;
    buildAndPush({ q: localQ, status: next, from: dateRange.from, to: dateRange.to, page: 1 });
  }

  function handleClearAll() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLocalQ("");
    setDateRange({ from: "", to: "" });
    setPaymentFilter("");
    router.push("/admin/orders");
  }

  const visibleOrders = useMemo(() => {
    if (!paymentFilter) return result.orders;
    if (paymentFilter === "card") {
      return result.orders.filter(
        (o) => o.payment_method === "card" || o.payment_method === "credit_card",
      );
    }
    return result.orders.filter((o) => o.payment_method === paymentFilter);
  }, [result.orders, paymentFilter]);

  const allSelected = visibleOrders.length > 0 && selectedRows.size === visibleOrders.length;
  const hasFilters = !!initialQ || !!initialStatus || !!dateRange.from || !!dateRange.to || !!paymentFilter;

  function toggleRow(id: string) {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-6 py-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <ShoppingBag size={19} className="text-brand-pink" />
          <h1 className="font-[Shrikhand] text-2xl text-white tracking-wider">PEDIDOS</h1>
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/20 border border-white/8 px-2 py-0.5">
            {`// ${result.total.toLocaleString("pt-BR")} total`}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/15 border border-white/5 px-3 py-1.5">
          {"// Pedidos entram pelo storefront"}
        </span>
      </div>

      <OrdersFilterBar
        localQ={localQ}
        onQChange={handleQChange}
        dateRange={dateRange}
        onDateChange={handleDateChange}
        paymentFilter={paymentFilter}
        onPaymentChange={setPaymentFilter}
        activeStatus={initialStatus}
        onStatusClick={handleStatusClick}
        hasFilters={hasFilters}
        onClearAll={handleClearAll}
      />

      {selectedRows.size > 0 && (
        <div className="shrink-0 bg-[#0a0a0a] border-b border-brand-pink/15 px-6 py-2 flex items-center gap-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-brand-pink">
            {`// ${selectedRows.size} selecionado${selectedRows.size !== 1 ? "s" : ""}`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedRows(new Set())}
            className="font-mono text-[10px] uppercase tracking-widest text-white/20 hover:text-white/50"
          >
            {"// Limpar seleção"}
          </button>
          <div className="ml-auto">
            <Badge variant="dev" label="Ações em massa — Em Desenvolvimento" />
          </div>
        </div>
      )}

      <OrdersTable
        orders={visibleOrders}
        totalCount={result.total}
        totalPages={result.totalPages}
        currentPage={currentPage}
        paymentFilter={paymentFilter}
        hasFilters={hasFilters}
        selectedRows={selectedRows}
        allSelected={allSelected}
        onToggleRow={toggleRow}
        onToggleAll={() =>
          setSelectedRows(allSelected ? new Set() : new Set(visibleOrders.map((o) => o.id)))
        }
        onClearAll={handleClearAll}
        onPageClick={(page) =>
          buildAndPush({ q: localQ, status: initialStatus, from: dateRange.from, to: dateRange.to, page })
        }
      />
    </div>
  );
}
