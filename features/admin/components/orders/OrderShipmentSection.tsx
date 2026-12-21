/**
 * Component: OrderShipmentSection — controles de geração, abertura e cancelamento de etiqueta Melhor Envio.
 */
"use client";

import { ExternalLink, FileText, X as XIcon } from "lucide-react";
import { Button } from "@features/admin/components/primitives/Button";
import type { useOrderDetailActions } from "@features/admin/hooks/useOrderDetailActions";
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";

interface Props {
  order: OrderDetailOrder;
  actions: ReturnType<typeof useOrderDetailActions>;
}

export function OrderShipmentSection({ order, actions }: Props) {
  const canGenerateLabel = order.status === "paid" && !order.me_order_id;
  const canCancelLabel =
    Boolean(order.me_order_id) && order.me_status !== "posted" && order.me_status !== "delivered";

  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
        {"// Melhor Envio"}
      </span>
      {canGenerateLabel && (
        <Button
          variant="primary"
          size="sm"
          onClick={actions.generateLabel}
          loading={actions.isGeneratingLabel}
          className="w-full"
        >
          <FileText size={14} />
          Gerar Etiqueta ME
        </Button>
      )}
      {actions.isGeneratingLabel && (
        <p className="font-mono text-[10px] uppercase tracking-widest text-brand-pink/50 animate-pulse text-center">
          {"// Aguardando Melhor Envio..."}
        </p>
      )}
      {order.me_label_url && (
        <a
          href={order.me_label_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-pink border border-brand-pink/30 hover:border-brand-pink transition-all duration-150"
        >
          <ExternalLink size={13} />
          Abrir Etiqueta PDF
        </a>
      )}
      {order.me_order_id && !order.me_label_url && (
        <div className="font-mono text-[11px] text-[#FFD700]/50 border border-[#FFD700]/15 px-3 py-2">
          {"// Etiqueta gerada — URL ainda sendo processada"}
        </div>
      )}
      {canCancelLabel && (
        <Button
          variant="danger"
          size="sm"
          onClick={actions.cancelLabel}
          loading={actions.isCancellingLabel}
          className="w-full"
        >
          <XIcon size={14} />
          Cancelar Etiqueta ME
        </Button>
      )}
      {order.me_status && (
        <div className="font-mono text-[10px] uppercase tracking-widest text-white/15 text-right">
          {`// ME: ${order.me_status}`}
        </div>
      )}
      {!canGenerateLabel && !order.me_order_id && (
        <div className="font-mono text-[11px] text-white/15 border border-white/5 px-3 py-2">
          {`// ${order.status !== "paid" ? "Disponível apenas para pedidos pagos" : "Etiqueta já gerada"}`}
        </div>
      )}
    </div>
  );
}
