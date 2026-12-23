"use client";
/**
 * Component: OrderShipmentSection — controles de geração, busca de URL, abertura e cancelamento de etiqueta ME.
 *
 * Permite consultar novamente GET /api/admin/orders/[id]/shipment quando me_order_id existe sem me_label_url.
 *
 * Usado em: features/admin/components/orders/OrderActionsSidebar.tsx.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, RefreshCw, X as XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import type { useOrderDetailActions } from "@features/admin/hooks/useOrderDetailActions";
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";

interface Props {
  order: OrderDetailOrder;
  actions: ReturnType<typeof useOrderDetailActions>;
}

export function OrderShipmentSection({ order, actions }: Props) {
  const router = useRouter();
  const [fetchedLabelUrl, setFetchedLabelUrl] = useState<string | null>(null);
  const [isFetchingLabel, setIsFetchingLabel] = useState(false);

  const labelUrl = order.me_label_url ?? fetchedLabelUrl;
  const canGenerateLabel = order.status === "paid" && !order.me_order_id;
  const canCancelLabel =
    Boolean(order.me_order_id) && order.me_status !== "posted" && order.me_status !== "delivered";

  async function handleFetchLabel() {
    setIsFetchingLabel(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/shipment`, { method: "GET" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 202) {
        toast.info(data.error ?? "Etiqueta ainda sendo processada. Tente novamente em instantes.");
        return;
      }
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao obter URL da etiqueta");
        return;
      }
      if (data.me_label_url) {
        setFetchedLabelUrl(data.me_label_url);
        window.open(data.me_label_url, "_blank", "noopener,noreferrer");
        toast.success("Etiqueta obtida com sucesso");
        router.refresh();
      }
    } catch {
      toast.error("Falha de conexão ao consultar etiqueta");
    } finally {
      setIsFetchingLabel(false);
    }
  }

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
      {labelUrl && (
        <a
          href={labelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-pink border border-brand-pink/30 hover:border-brand-pink transition-all duration-150"
        >
          <ExternalLink size={13} />
          Abrir Etiqueta PDF
        </a>
      )}
      {order.me_order_id && !labelUrl && (
        <div className="flex flex-col gap-2">
          <div className="font-mono text-[11px] text-[#FFD700]/70 border border-[#FFD700]/20 bg-[#FFD700]/5 px-3 py-2">
            {"// Etiqueta gerada — URL ainda não disponível"}
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleFetchLabel}
            loading={isFetchingLabel}
            className="w-full"
          >
            <RefreshCw size={13} />
            Obter Etiqueta
          </Button>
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
        <div className="font-mono text-[10px] uppercase tracking-widest text-white/25 text-right">
          {`// ME: ${order.me_status}`}
        </div>
      )}
      {!canGenerateLabel && !order.me_order_id && (
        <div className="font-mono text-[11px] text-white/25 border border-white/5 px-3 py-2">
          {`// ${order.status !== "paid" ? "Disponível apenas para pedidos pagos" : "Etiqueta já gerada"}`}
        </div>
      )}
    </div>
  );
}
