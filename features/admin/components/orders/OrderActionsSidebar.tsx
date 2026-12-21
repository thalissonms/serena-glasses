/**
 * Component: OrderActionsSidebar — painel lateral sticky com status, rastreio, etiqueta ME, retry e estorno.
 */
"use client";

import { AlertTriangle, RefreshCw, Truck } from "lucide-react";
import { OrderConfirmModals } from "@features/admin/components/orders/OrderConfirmModals";
import { ORDER_STATUS_OPTIONS } from "@features/admin/components/orders/OrderDetailPrimitives";
import { OrderShipmentSection } from "@features/admin/components/orders/OrderShipmentSection";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";
import type { useOrderDetailActions } from "@features/admin/hooks/useOrderDetailActions";
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";
import { MAX_ATTEMPTS } from "@features/checkout/services/paymentRetry";

const REFUNDABLE_STATUSES = new Set(["paid", "processing", "shipped"]);

interface Props {
  order: OrderDetailOrder;
  actions: ReturnType<typeof useOrderDetailActions>;
}

export function OrderActionsSidebar({ order, actions }: Props) {
  const isRefundable = REFUNDABLE_STATUSES.has(order.status);

  return (
    <>
      <div className="sticky top-4">
        <div
          style={{
            boxShadow:
              "4px 4px 0 var(--brand-pink), inset 1px 1px 0 rgba(255,255,255,0.06), inset -1px -1px 0 rgba(0,0,0,0.4)",
          }}
          className="bg-[#0a0a0a] border-2 border-brand-pink/30"
        >
          <div className="px-4 py-3 border-b border-brand-pink/15 bg-linear-to-r from-[var(--brand-pink)]/10 via-[var(--brand-pink)]/5 to-transparent">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-pink/60">
              {"// Painel de Ações"}
            </span>
          </div>

          <div className="p-4 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
                {"// Status"}
              </span>
              <Select
                value={actions.selectedStatus}
                onValueChange={actions.setSelectedStatus}
                options={ORDER_STATUS_OPTIONS}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => actions.setStatusConfirmOpen(true)}
                disabled={actions.selectedStatus === order.status || actions.isSavingStatus}
                loading={actions.isSavingStatus}
                className="w-full"
              >
                Salvar Status
              </Button>
            </div>

            <div className="border-t border-white/5" />

            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
                {"// Rastreio Manual"}
              </span>
              <Input
                value={actions.trackingCode}
                onChange={(e) => actions.setTrackingCode(e.target.value)}
                placeholder="Código de rastreio"
              />
              <Input
                value={actions.trackingCarrier}
                onChange={(e) => actions.setTrackingCarrier(e.target.value)}
                placeholder="Transportadora"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={actions.saveTracking}
                loading={actions.isSavingTracking}
                className="w-full"
              >
                <Truck size={14} />
                Salvar Rastreio
              </Button>
            </div>

            <div className="border-t border-white/5" />

            <OrderShipmentSection order={order} actions={actions} />

            {order.status === "payment_failed" && (
              <>
                <div className="border-t border-white/5" />
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
                      {"// Pagamento"}
                    </span>
                    <span className="font-mono text-[11px] text-red-400/50">
                      {`// ${order.payment_attempts}/${MAX_ATTEMPTS} tentativas`}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={actions.retryPayment}
                    loading={actions.isRetrying}
                    className="w-full"
                  >
                    <RefreshCw size={14} />
                    Reativar para Retry
                  </Button>
                  <p className="font-mono text-[10px] text-white/20 leading-relaxed">
                    {"// Reseta para Pendente e abre janela de 24h."}
                  </p>
                </div>
              </>
            )}

            {isRefundable && (
              <>
                <div className="border-t border-red-500/10" />
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-400/35">
                    {"// Zona de Perigo"}
                  </span>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => actions.setRefundModalOpen(true)}
                    disabled={actions.isRefunding}
                    loading={actions.isRefunding}
                    className="w-full"
                  >
                    <AlertTriangle size={14} />
                    Emitir Reembolso
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <OrderConfirmModals order={order} actions={actions} />
    </>
  );
}
