/**
 * Component: OrderConfirmModals — modais de confirmação de status e reembolso do pedido.
 */
"use client";

import { AlertTriangle } from "lucide-react";
import {
  fmtOrderPrice,
  ORDER_STATUS_LABEL,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { useOrderDetailActions } from "@features/admin/hooks/useOrderDetailActions";
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";

interface Props {
  order: OrderDetailOrder;
  actions: ReturnType<typeof useOrderDetailActions>;
}

export function OrderConfirmModals({ order, actions }: Props) {
  return (
    <>
      <Modal
        open={actions.statusConfirmOpen}
        onOpenChange={actions.setStatusConfirmOpen}
        title="Confirmar Mudança de Status"
        description="Esta ação pode disparar emails automáticos"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => actions.setStatusConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" onClick={actions.saveStatus} loading={actions.isSavingStatus}>
              Confirmar
            </Button>
          </>
        }
      >
        <p className="font-poppins text-[15px] text-white/60 leading-relaxed">
          Alterar status de{" "}
          <span className="text-brand-pink font-bold">
            {ORDER_STATUS_LABEL[order.status] ?? order.status}
          </span>{" "}
          para{" "}
          <span className="text-brand-pink font-bold">
            {ORDER_STATUS_LABEL[actions.selectedStatus] ?? actions.selectedStatus}
          </span>
          ?
        </p>
      </Modal>

      <Modal
        open={actions.refundModalOpen}
        onOpenChange={actions.setRefundModalOpen}
        title="Confirmar Reembolso"
        description="Esta ação é irreversível"
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => actions.setRefundModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" size="sm" onClick={actions.refundOrder} loading={actions.isRefunding}>
              <AlertTriangle size={14} />
              Confirmar Reembolso
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="font-poppins text-[15px] text-white/60 leading-relaxed">
            Você está prestes a reembolsar{" "}
            <span className="text-white font-bold">{fmtOrderPrice(order.total)}</span> ao cliente{" "}
            <span className="text-brand-pink font-semibold">{order.full_name}</span>.
          </p>
          <div className="border border-red-500/20 bg-red-500/5 p-3 flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-red-400/60 font-bold">
              {"// Efeitos em cascata:"}
            </span>
            <ul className="font-mono text-[12px] text-white/35 flex flex-col gap-1 mt-1">
              <li>· Reembolso processado no Mercado Pago</li>
              <li>· Etiqueta ME cancelada (se gerada e não postada)</li>
              <li>· Email de cancelamento enviado ao cliente</li>
              <li>· Status do pedido alterado para &quot;Reembolsado&quot;</li>
            </ul>
          </div>
        </div>
      </Modal>
    </>
  );
}
