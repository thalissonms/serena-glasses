"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import i18n from "@i18n/i18n";
import { useCartStore } from "@features/cart/store/cart.store";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { useMpCardToken } from "./useMpCardToken";
import { getAnonymousId } from "@shared/utils/anonymousId";
import { formatPrice } from "@features/products/utils/formatPrice";
import { y2kToast } from "@shared/lib/y2kToast";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import type { CheckoutFormData, CheckoutPhase } from "../types/checkout.types";

type Props = {
  total: number;
  isFreeShippingCoupon: boolean;
  clearDraft: () => void;
  onComplete: () => void;
};

/**
 * Núcleo do checkout: tokeniza cartão (MP), envia POST /api/checkout
 * e gerencia transições de fase (form -> pix | boleto | aprovado | retry).
 */
export function useCheckoutSubmission({ total, isFreeShippingCoupon, clearDraft, onComplete }: Props) {
  const { handleSubmit, watch, setValue } = useCheckoutForm();
  const { items, appliedCoupon, selectedShipping, clearCart } = useCartStore();
  const { isReady, createCardToken } = useMpCardToken();
  const router = useRouter();
  const paymentMethod = watch("payment.method");

  const [phase, setPhase] = useState<CheckoutPhase>({ status: "form" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [cardRetryCount, setCardRetryCount] = useState<number | null>(null);

  function clearCardFields() {
    setValue("payment.cardNumber", "");
    setValue("payment.cardName", "");
    setValue("payment.cardExpiry", "");
    setValue("payment.cardCvv", "");
    setCardRetryCount(null);
  }

  async function onSubmit(formData: CheckoutFormData) {
    setIsSubmitting(true);

    if (!selectedShipping) {
      y2kToast.error(i18n.t("checkout:errors.selectShipping"));
      setIsSubmitting(false);
      return;
    }

    try {
      let cardToken: string | undefined;
      let cardPaymentMethodId: string | undefined;

      if (paymentMethod === PaymentMethod.Card) {
        if (!isReady) {
          y2kToast.error(i18n.t("checkout:errors.paymentNotLoaded"));
          setIsSubmitting(false);
          return;
        }

        const [month, shortYear] = (formData.payment.cardExpiry ?? "").split("/");
        const year = (shortYear ?? "").length === 2 ? `20${shortYear}` : (shortYear ?? "");

        try {
          const tokenResult = await createCardToken({
            cardNumber: (formData.payment.cardNumber ?? "").replace(/\s/g, ""),
            cardholderName: formData.payment.cardName ?? "",
            cardExpirationMonth: month ?? "",
            cardExpirationYear: year,
            securityCode: formData.payment.cardCvv ?? "",
            identificationType: "CPF",
            identificationNumber: formData.identification.cpf.replace(/\D/g, ""),
          });
          cardToken = tokenResult.token;
          cardPaymentMethodId = tokenResult.paymentMethodId;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : undefined;
          y2kToast.error(msg ?? i18n.t("checkout:errors.invalidCardData"));
          setIsSubmitting(false);
          return;
        }
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(pendingOrderId && { orderId: pendingOrderId }),
          formData: {
            ...formData,
            payment: { method: formData.payment.method, installments: formData.payment.installments },
          },
          items,
          couponCode: appliedCoupon?.code ?? null,
          anonymousId: getAnonymousId(),
          shippingServiceId: selectedShipping.id,
          shippingServiceName: selectedShipping.name,
          shippingPrice: isFreeShippingCoupon ? 0 : selectedShipping.price,
          ...(cardToken && {
            cardToken,
            cardPaymentMethodId,
            cardInstallments: Number(formData.payment.installments ?? 1),
          }),
        }),
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok && !result.kind) {
        y2kToast.error(result.error ?? i18n.t("checkout:errors.processFailed"));
        setIsSubmitting(false);
        return;
      }

      if (paymentMethod === PaymentMethod.Card) {
        const kind = result.kind as string | undefined;

        if (kind === "approved" || result.payment?.status === "approved") {
          onComplete();
          clearDraft();
          clearCart();
          router.push(`/checkout/success?order=${result.orderNumber}`);
          return;
        }

        if (kind === "cancelled") {
          y2kToast.error(result.errorMessage ?? i18n.t("checkout:errors.orderCancelled"));
          setPendingOrderId(null);
          setCardRetryCount(null);
          setIsSubmitting(false);
          return;
        }

        if (kind === "data_error") {
          y2kToast.error(result.errorMessage ?? i18n.t("checkout:errors.paymentDeclined"));
          setPendingOrderId(result.orderId);
          setCardRetryCount(result.attempts);
          setIsSubmitting(false);
          return;
        }

        y2kToast.error(result.error ?? i18n.t("checkout:errors.paymentNotApproved"));
        setIsSubmitting(false);
        return;
      }

      if (paymentMethod === PaymentMethod.PIX) {
        onComplete();
        clearDraft();
        clearCart();
        setPhase({
          status: "pix", orderNumber: result.orderNumber, orderId: result.orderId ?? "",
          qrCodeBase64: result.payment?.qrCodeBase64 ?? "", pixCopyPaste: result.payment?.pixCopyPaste ?? "",
          totalBRL: formatPrice(total),
        });
        return;
      }

      if (paymentMethod === PaymentMethod.Boleto) {
        onComplete();
        clearDraft();
        clearCart();
        setPhase({
          status: "boleto", orderNumber: result.orderNumber, orderId: result.orderId ?? "",
          boletoUrl: result.payment?.boletoUrl ?? "", barcode: result.payment?.barcode ?? "",
          totalBRL: formatPrice(total),
        });
        return;
      }
    } catch {
      y2kToast.error(i18n.t("checkout:errors.submitFailed"));
    } finally {
      setIsSubmitting(false);
    }
  }

  const submitCheckout = handleSubmit(
    onSubmit,
    () => y2kToast.error(i18n.t("checkout:errors.requiredFields")),
  );

  return {
    phase,
    isSubmitting,
    cardRetryCount,
    clearCardFields,
    submitCheckout,
  };
}
