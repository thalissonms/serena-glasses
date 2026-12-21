/**
 * Hook: useOrderDetailActions — mutações administrativas sobre um pedido (status, rastreio, ME, retry, estorno).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ORDER_STATUS_LABEL } from "@features/admin/components/orders/OrderDetailPrimitives";
import type { OrderDetailOrder } from "@features/admin/types/order/orderDetail.types";

export function useOrderDetailActions(order: OrderDetailOrder) {
  const router = useRouter();

  const [selectedStatus, setSelectedStatus] = useState(order.status);
  const [trackingCode, setTrackingCode] = useState(order.tracking_code ?? "");
  const [trackingCarrier, setTrackingCarrier] = useState(order.tracking_carrier ?? "");
  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);

  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [isSavingTracking, setIsSavingTracking] = useState(false);
  const [isGeneratingLabel, setIsGeneratingLabel] = useState(false);
  const [isCancellingLabel, setIsCancellingLabel] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRefunding, setIsRefunding] = useState(false);

  async function saveStatus() {
    setIsSavingStatus(true);
    setStatusConfirmOpen(false);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: selectedStatus }),
    });
    setIsSavingStatus(false);
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({}));
      toast.error(error ?? "Erro ao atualizar status");
      return;
    }
    toast.success(`Status atualizado para "${ORDER_STATUS_LABEL[selectedStatus] ?? selectedStatus}"`);
    router.refresh();
  }

  async function saveTracking() {
    setIsSavingTracking(true);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tracking_code: trackingCode, tracking_carrier: trackingCarrier }),
    });
    setIsSavingTracking(false);
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({}));
      toast.error(error ?? "Erro ao salvar rastreio");
      return;
    }
    toast.success("Rastreio salvo com sucesso");
    router.refresh();
  }

  async function generateLabel() {
    setIsGeneratingLabel(true);
    const res = await fetch(`/api/admin/orders/${order.id}/shipment`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setIsGeneratingLabel(false);
    if (!res.ok) {
      toast.error(data.error ?? "Erro ao gerar etiqueta");
      return;
    }
    if (data.me_label_url) {
      window.open(data.me_label_url, "_blank", "noopener,noreferrer");
      toast.success("Etiqueta gerada com sucesso");
    } else {
      toast.success("Etiqueta gerada — URL ainda sendo processada. Recarregue em segundos.");
    }
    router.refresh();
  }

  async function cancelLabel() {
    setIsCancellingLabel(true);
    const res = await fetch(`/api/admin/orders/${order.id}/shipment`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setIsCancellingLabel(false);
    if (!res.ok) {
      toast.error(data.error ?? "Erro ao cancelar etiqueta");
      return;
    }
    toast.success("Etiqueta cancelada no Melhor Envio");
    router.refresh();
  }

  async function retryPayment() {
    setIsRetrying(true);
    const res = await fetch(`/api/admin/orders/${order.id}/retry`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setIsRetrying(false);
    if (!res.ok) {
      toast.error(data.error ?? "Erro ao reativar pedido");
      return;
    }
    toast.success("Pedido reativado — cliente recebe nova janela de 24h");
    router.refresh();
  }

  async function refundOrder() {
    setIsRefunding(true);
    setRefundModalOpen(false);
    const res = await fetch(`/api/admin/orders/${order.id}/refund`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setIsRefunding(false);
    if (!res.ok) {
      toast.error(data.error ?? "Erro ao processar reembolso");
      return;
    }
    toast.success("Reembolso processado com sucesso");
    router.refresh();
  }

  return {
    selectedStatus,
    setSelectedStatus,
    trackingCode,
    setTrackingCode,
    trackingCarrier,
    setTrackingCarrier,
    statusConfirmOpen,
    setStatusConfirmOpen,
    refundModalOpen,
    setRefundModalOpen,
    isSavingStatus,
    isSavingTracking,
    isGeneratingLabel,
    isCancellingLabel,
    isRetrying,
    isRefunding,
    saveStatus,
    saveTracking,
    generateLabel,
    cancelLabel,
    retryPayment,
    refundOrder,
  };
}
