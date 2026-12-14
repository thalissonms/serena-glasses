/**
 * Component: OrdersFilterBar — barra sticky de busca textual, período, pagamento e chips de status.
 */
"use client";

import { clsx } from "clsx";
import { Search, X } from "lucide-react";
import { DateRangePicker } from "@features/admin/components/primitives/DateRangePicker";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";

const STATUS_CHIPS = [
  { value: "", label: "TODOS", color: null },
  { value: "pending", label: "PENDENTE", color: "#FFD700" },
  { value: "paid", label: "PAGO", color: "var(--brand-pink)" },
  { value: "processing", label: "PROCESSANDO", color: "#3B82F6" },
  { value: "shipped", label: "ENVIADO", color: "var(--brand-pink)" },
  { value: "delivered", label: "ENTREGUE", color: "#10B981" },
  { value: "cancelled", label: "CANCELADO", color: "rgba(255,255,255,0.3)" },
  { value: "refunded", label: "REEMBOLSADO", color: "#EF4444" },
  { value: "payment_failed", label: "FALHOU", color: "#EF4444" },
] as const;

const PAYMENT_OPTIONS = [
  { value: "", label: "Todos pagamentos" },
  { value: "pix", label: "PIX" },
  { value: "card", label: "Cartão de Crédito" },
  { value: "boleto", label: "Boleto" },
  { value: "boleto_bancario", label: "Boleto Bancário" },
  { value: "mercadopago", label: "Mercado Pago" },
];

interface OrdersFilterBarProps {
  localQ: string;
  onQChange: (v: string) => void;
  dateRange: { from: string; to: string };
  onDateChange: (range: { from: string; to: string }) => void;
  paymentFilter: string;
  onPaymentChange: (v: string) => void;
  activeStatus: string;
  onStatusClick: (status: string) => void;
  hasFilters: boolean;
  onClearAll: () => void;
}

export function OrdersFilterBar({
  localQ,
  onQChange,
  dateRange,
  onDateChange,
  paymentFilter,
  onPaymentChange,
  activeStatus,
  onStatusClick,
  hasFilters,
  onClearAll,
}: OrdersFilterBarProps) {
  return (
    <div className="sticky top-0 z-20 bg-[#050505]/95 backdrop-blur-sm border-b border-white/5 px-6 pt-3 pb-3 shrink-0">
      <div className="flex items-end gap-3 flex-wrap mb-3">
        <div className="min-w-[220px] flex-1 max-w-[300px]">
          <Input
            value={localQ}
            onChange={(e) => onQChange(e.target.value)}
            placeholder="Número, nome, e-mail..."
            prefix={<Search size={14} />}
            suffix={
              localQ ? (
                <button
                  type="button"
                  onClick={() => onQChange("")}
                  className="text-white/20 hover:text-white/60 transition-colors"
                >
                  <X size={13} />
                </button>
              ) : null
            }
          />
        </div>

        <DateRangePicker value={dateRange} onChange={onDateChange} label="Período" />

        <div className="min-w-[180px]">
          <Select
            value={paymentFilter}
            onValueChange={onPaymentChange}
            options={PAYMENT_OPTIONS}
            label="Pagamento"
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="self-end flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-brand-pink border border-white/5 hover:border-brand-pink/30 px-3 py-2.5 transition-all duration-150"
          >
            <X size={12} />
            Limpar
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {STATUS_CHIPS.map((chip) => {
          const isActive = activeStatus === chip.value || (!activeStatus && chip.value === "");
          const activeStyle =
            isActive && chip.color
              ? {
                  borderColor: chip.color,
                  color: chip.color,
                  backgroundColor: `${chip.color}18`,
                  boxShadow: `0 0 8px ${chip.color}35`,
                }
              : undefined;

          return (
            <button
              type="button"
              key={chip.value}
              onClick={() => onStatusClick(chip.value)}
              style={activeStyle}
              className={clsx(
                "font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 border transition-all duration-150",
                isActive && !chip.color
                  ? "border-brand-pink text-brand-pink bg-brand-pink/8 shadow-[0_0_8px_rgba(255,0,182,0.25)]"
                  : !isActive
                    ? "border-white/8 text-white/25 hover:border-white/20 hover:text-white/50"
                    : "",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
