"use client";
/**
 * Component: OrdersListClient — listagem de pedidos com filtros server-side e exportação CSV.
 *
 * Sincroniza busca, status, método de pagamento, período e paginação na URL e aciona download seguro de CSV.
 *
 * Usado em: src/app/admin/(app)/orders/page.tsx.
 */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { OrdersFilterBar } from "@features/admin/components/orders/OrdersFilterBar";
import { OrdersTable } from "@features/admin/components/orders/OrdersTable";
import { Button } from "@features/admin/components/primitives/Button";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import type { OrdersListResult } from "@features/admin/services/ordersList.service";

interface Props {
  result: OrdersListResult;
  initialQ: string;
  initialStatus: string;
  initialPaymentMethod: string;
  initialFrom: string;
  initialTo: string;
  currentPage: number;
}

function buildFilterParams(opts: {
  q: string;
  status: string;
  payment_method: string;
  from: string;
  to: string;
  page?: number;
}): URLSearchParams {
  const params = new URLSearchParams();
  if (opts.q) params.set("q", opts.q);
  if (opts.status) params.set("status", opts.status);
  if (opts.payment_method) params.set("payment_method", opts.payment_method);
  if (opts.from) params.set("from", opts.from);
  if (opts.to) params.set("to", opts.to);
  if (opts.page && opts.page > 1) params.set("page", String(opts.page));
  return params;
}

export function OrdersListClient({
  result,
  initialQ,
  initialStatus,
  initialPaymentMethod,
  initialFrom,
  initialTo,
  currentPage,
}: Props) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [localQ, setLocalQ] = useState(initialQ);
  const [dateRange, setDateRange] = useState({ from: initialFrom, to: initialTo });
  const [isExporting, setIsExporting] = useState(false);

  function buildAndPush(opts: {
    q: string;
    status: string;
    payment_method: string;
    from: string;
    to: string;
    page: number;
  }) {
    const qs = buildFilterParams(opts).toString();
    router.push(`/admin/orders${qs ? `?${qs}` : ""}`);
  }

  function handleQChange(value: string) {
    setLocalQ(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      buildAndPush({
        q: value,
        status: initialStatus,
        payment_method: initialPaymentMethod,
        from: dateRange.from,
        to: dateRange.to,
        page: 1,
      });
    }, 400);
  }

  function handleDateChange(range: { from: string; to: string }) {
    setDateRange(range);
    buildAndPush({
      q: localQ,
      status: initialStatus,
      payment_method: initialPaymentMethod,
      from: range.from,
      to: range.to,
      page: 1,
    });
  }

  function handlePaymentChange(payment_method: string) {
    buildAndPush({
      q: localQ,
      status: initialStatus,
      payment_method,
      from: dateRange.from,
      to: dateRange.to,
      page: 1,
    });
  }

  function handleStatusClick(status: string) {
    const next = status === initialStatus ? "" : status;
    buildAndPush({
      q: localQ,
      status: next,
      payment_method: initialPaymentMethod,
      from: dateRange.from,
      to: dateRange.to,
      page: 1,
    });
  }

  function handleClearAll() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLocalQ("");
    setDateRange({ from: "", to: "" });
    router.push("/admin/orders");
  }

  async function handleExportCsv() {
    setIsExporting(true);
    try {
      const params = buildFilterParams({
        q: localQ.trim(),
        status: initialStatus,
        payment_method: initialPaymentMethod,
        from: dateRange.from,
        to: dateRange.to,
      });
      const qs = params.toString();
      const res = await fetch(`/api/admin/orders/export${qs ? `?${qs}` : ""}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error ?? "Erro ao exportar pedidos");
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] ?? "pedidos-serena.csv";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("CSV exportado com sucesso");
    } catch {
      toast.error("Falha de conexão ao exportar CSV");
    } finally {
      setIsExporting(false);
    }
  }

  const hasFilters =
    Boolean(initialQ) ||
    Boolean(initialStatus) ||
    Boolean(initialPaymentMethod) ||
    Boolean(dateRange.from) ||
    Boolean(dateRange.to);

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-6 pt-4 pb-2 shrink-0">
        <PageHeader
          icon={ShoppingBag}
          title="Pedidos"
          subtitle={`${result.total.toLocaleString("pt-BR")} pedido${result.total !== 1 ? "s" : ""} encontrados`}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportCsv}
              loading={isExporting}
            >
              <Download size={14} />
              Exportar CSV
            </Button>
          }
        />
      </div>

      <OrdersFilterBar
        localQ={localQ}
        onQChange={handleQChange}
        dateRange={dateRange}
        onDateChange={handleDateChange}
        paymentFilter={initialPaymentMethod}
        onPaymentChange={handlePaymentChange}
        activeStatus={initialStatus}
        onStatusClick={handleStatusClick}
        hasFilters={hasFilters}
        onClearAll={handleClearAll}
      />

      <OrdersTable
        orders={result.orders}
        totalCount={result.total}
        totalPages={result.totalPages}
        currentPage={currentPage}
        hasFilters={hasFilters}
        onClearAll={handleClearAll}
        onPageClick={(page) =>
          buildAndPush({
            q: localQ,
            status: initialStatus,
            payment_method: initialPaymentMethod,
            from: dateRange.from,
            to: dateRange.to,
            page,
          })
        }
      />
    </div>
  );
}
