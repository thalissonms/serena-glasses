/**
 * Primitivos e formatadores reutilizáveis para a visão de detalhe de pedido no painel admin.
 */
import { type ReactNode } from "react";
import { clsx } from "clsx";
import { Badge } from "@features/admin/components/primitives/Badge";

export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Aguardando" },
  { value: "paid", label: "Pago" },
  { value: "processing", label: "Processando" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
  { value: "payment_failed", label: "Pagamento Falhou" },
  { value: "refunded", label: "Reembolsado" },
];

export const ORDER_STATUS_LABEL: Record<string, string> = Object.fromEntries(
  ORDER_STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

type BadgeStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

const VALID_BADGE_STATUSES = new Set<string>([
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]);

export function fmtOrderPrice(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
}

export function fmtOrderCEP(cep: string | null): string {
  if (!cep) return "—";
  const d = cep.replace(/\D/g, "");
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : cep;
}

export function fmtOrderCPF(cpf: string | null): string {
  if (!cpf) return "—";
  const d = cpf.replace(/\D/g, "");
  return d.length === 11
    ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
    : cpf;
}

export function OrderSectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="bg-[#0a0a0a] border border-white/6 shadow-[inset_1px_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-[#0a0a0a]/50">
        <span className="text-white/20">{icon}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/30">
          {`// ${title}`}
        </span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function OrderDataRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 border-b border-white/4 last:border-0">
      <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/25 shrink-0">
        {`// ${label}`}
      </span>
      <span
        className={clsx(
          "text-right truncate max-w-[60%]",
          mono
            ? "font-mono text-[12px] text-white/55"
            : "font-poppins text-[14px] text-white/60",
        )}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

export function OrderStatusBadge({ status }: { status: string }) {
  if (VALID_BADGE_STATUSES.has(status)) {
    return <Badge variant={status as BadgeStatus} />;
  }
  if (status === "payment_failed") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.25em] border text-red-400 border-red-500/30 bg-red-500/8">
        {"// FALHOU"}
      </span>
    );
  }
  return <span className="font-mono text-[11px] text-white/25">{`// ${status}`}</span>;
}
