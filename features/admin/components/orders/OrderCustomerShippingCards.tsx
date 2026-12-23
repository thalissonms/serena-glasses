"use client";
/**
 * Component: OrderCustomerShippingCards — cliente (telefone editável), erro de pagamento, endereço e rastreio.
 *
 * Permite corrigir telefone para destravar etiquetas Melhor Envio e exibe payment_error de forma estruturada.
 *
 * Usado em: features/admin/components/orders/OrderDetailClient.tsx.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { AlertTriangle, ChevronDown, ChevronUp, Clock, MapPin, Pencil, User } from "lucide-react";
import { toast } from "sonner";
import {
  fmtOrderCEP,
  fmtOrderCPF,
  OrderDataRow,
  OrderSectionCard,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import type { TrackingEvent } from "@features/admin/types/order/orderDetail.types";
import type { OrderDetailOrderWithError } from "@features/admin/types/sales.types";
import { fmtDateTime } from "@features/admin/utils/formatDate";
import { parsePaymentError } from "@features/admin/utils/paymentError";

interface Props {
  order: OrderDetailOrderWithError;
  events: TrackingEvent[];
}

export function OrderCustomerShippingCards({ order, events }: Props) {
  const router = useRouter();
  const [metadataExpanded, setMetadataExpanded] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneValue, setPhoneValue] = useState(order.phone ?? "");
  const [displayPhone, setDisplayPhone] = useState(order.phone ?? "");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isSavingPhone, setIsSavingPhone] = useState(false);

  const paymentError = parsePaymentError(order.payment_error);

  async function handleSavePhone() {
    setPhoneError(null);
    setIsSavingPhone(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneValue.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const issueMessage =
          Array.isArray(body.issues) && typeof body.issues[0]?.message === "string"
            ? body.issues[0].message
            : null;
        const message = issueMessage ?? body.error ?? "Telefone inválido";
        setPhoneError(message);
        toast.error(message);
        return;
      }

      setDisplayPhone(phoneValue.trim());
      setIsEditingPhone(false);
      toast.success("Telefone atualizado com sucesso");
      router.refresh();
    } catch {
      toast.error("Falha de conexão ao salvar telefone");
    } finally {
      setIsSavingPhone(false);
    }
  }

  return (
    <>
      {paymentError && (
        <div className="bg-[#0a0a0a] border border-red-500/35 shadow-[inset_0_0_20px_rgba(239,68,68,0.08)]">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-red-500/20 bg-red-500/8">
            <AlertTriangle size={15} className="text-red-400 shrink-0" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-400">
              {"// Erro de Pagamento"}
            </span>
          </div>
          <div className="p-4 flex flex-col">
            {paymentError.statusDetail && (
              <OrderDataRow
                label="Motivo"
                value={
                  paymentError.statusDetailLabel
                    ? `${paymentError.statusDetailLabel} (${paymentError.statusDetail})`
                    : paymentError.statusDetail
                }
                mono
              />
            )}
            {paymentError.mpStatus && (
              <OrderDataRow label="Status MP" value={paymentError.mpStatus} mono />
            )}
            {paymentError.code && (
              <OrderDataRow label="Código" value={paymentError.code} mono />
            )}
            {paymentError.message && (
              <div className="py-2 border-b border-white/5 last:border-0">
                <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/30 block mb-1">
                  {"// Detalhe"}
                </span>
                <p className="font-mono text-[12px] text-red-300/90 leading-relaxed break-words">
                  {paymentError.message}
                </p>
              </div>
            )}
            {paymentError.extraEntries.map((entry) => (
              <OrderDataRow key={entry.key} label={entry.key} value={entry.value} mono />
            ))}
          </div>
        </div>
      )}

      <OrderSectionCard title="Cliente" icon={<User size={15} />}>
        <div className="flex flex-col">
          <OrderDataRow label="Nome" value={order.full_name} />
          <OrderDataRow label="Email" value={order.email} mono />
          <OrderDataRow label="CPF" value={fmtOrderCPF(order.cpf)} mono />

          <div className="py-2 border-b border-white/4 last:border-0">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/25 shrink-0">
                {"// Telefone"}
              </span>
              {!isEditingPhone ? (
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={clsx(
                      "font-mono text-[12px]",
                      displayPhone ? "text-white/65" : "text-[#FFD700]/75",
                    )}
                  >
                    {displayPhone || "Ausente"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneValue(displayPhone);
                      setPhoneError(null);
                      setIsEditingPhone(true);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-brand-pink/80 hover:text-brand-pink border border-brand-pink/30 hover:border-brand-pink px-2 py-0.5 transition-colors"
                  >
                    <Pencil size={11} />
                    Editar
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-end gap-2 flex-1 max-w-xs">
                  <Input
                    value={phoneValue}
                    onChange={(e) => {
                      setPhoneValue(e.target.value);
                      if (phoneError) setPhoneError(null);
                    }}
                    placeholder="(11) 99999-9999"
                    error={phoneError ?? undefined}
                    className="text-right"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isSavingPhone}
                      onClick={() => {
                        setIsEditingPhone(false);
                        setPhoneValue(displayPhone);
                        setPhoneError(null);
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={isSavingPhone}
                      onClick={handleSavePhone}
                    >
                      Salvar
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {!displayPhone && !isEditingPhone && (
              <p className="font-mono text-[10px] text-[#FFD700]/60 mt-1 text-right">
                Necessário para gerar etiqueta no Melhor Envio
              </p>
            )}
          </div>
        </div>
      </OrderSectionCard>

      <OrderSectionCard title="Endereço de Entrega" icon={<MapPin size={15} />}>
        <div className="flex flex-col">
          <OrderDataRow label="CEP" value={fmtOrderCEP(order.cep)} mono />
          <OrderDataRow
            label="Endereço"
            value={
              order.street
                ? `${order.street}, ${order.street_number ?? "s/n"}${order.complement ? ` — ${order.complement}` : ""}`
                : "—"
            }
          />
          <OrderDataRow label="Bairro" value={order.neighborhood ?? "—"} />
          <OrderDataRow
            label="Cidade / Estado"
            value={order.city ? `${order.city} / ${order.state}` : "—"}
          />
          <OrderDataRow label="Serviço de frete" value={order.shipping_service_name ?? "—"} />
        </div>
      </OrderSectionCard>

      <OrderSectionCard title="Eventos de Rastreio" icon={<Clock size={15} />}>
        {events.length === 0 ? (
          <div className="py-6 text-center">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">
              {"// Nenhum evento de rastreio registrado"}
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {events.map((event, i) => (
              <div key={event.id} className="flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center">
                  <div
                    className={clsx(
                      "w-2 h-2 border mt-1.5 shrink-0",
                      i === 0
                        ? "border-brand-pink bg-brand-pink/30 shadow-[0_0_6px_var(--brand-pink)]"
                        : "border-white/15 bg-transparent",
                    )}
                  />
                  {i < events.length - 1 && (
                    <div className="w-px flex-1 bg-white/6 mt-1 min-h-[16px]" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 pb-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/30">
                    {`// ${fmtDateTime(event.occurred_at)}${event.location ? ` · ${event.location}` : ""}`}
                  </span>
                  <span className="font-poppins text-[14px] text-white/70">{event.description}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </OrderSectionCard>

      <div className="bg-[#0a0a0a] border border-white/6">
        <button
          type="button"
          onClick={() => setMetadataExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-white/2 transition-colors"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/30">
            {"// Metadados do Pedido"}
          </span>
          {metadataExpanded ? (
            <ChevronUp size={15} className="text-white/25" />
          ) : (
            <ChevronDown size={15} className="text-white/25" />
          )}
        </button>
        {metadataExpanded && (
          <div className="px-4 pb-4 border-t border-white/5">
            <div className="flex flex-col mt-3">
              <OrderDataRow label="ID do pedido" value={order.id} mono />
              <OrderDataRow label="MP Payment ID" value={order.mp_payment_id ?? "—"} mono />
              <OrderDataRow label="Método de pagamento" value={order.payment_method} mono />
              <OrderDataRow
                label="Tentativas de pagamento"
                value={String(order.payment_attempts)}
                mono
              />
              <OrderDataRow label="Pago em" value={fmtDateTime(order.paid_at)} mono />
              <OrderDataRow label="Enviado em" value={fmtDateTime(order.shipped_at)} mono />
              <OrderDataRow label="Entregue em" value={fmtDateTime(order.delivered_at)} mono />
              <OrderDataRow label="Expira em" value={fmtDateTime(order.expires_at)} mono />
              <OrderDataRow label="Cancelado em" value={fmtDateTime(order.cancelled_at)} mono />
              <OrderDataRow label="Motivo cancel." value={order.cancel_reason ?? "—"} mono />
              {order.coupon_code && (
                <>
                  <OrderDataRow label="Cupom aplicado" value={order.coupon_code} mono />
                  <OrderDataRow label="Desconto (cents)" value={String(order.discount)} mono />
                </>
              )}
              <OrderDataRow label="ME Order ID" value={order.me_order_id ?? "—"} mono />
              <OrderDataRow label="ME Status" value={order.me_status ?? "—"} mono />
              <OrderDataRow label="Atualizado em" value={fmtDateTime(order.updated_at)} mono />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
