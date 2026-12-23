"use client";
/**
 * Component: CheckoutContentPage — página desktop de checkout com formulário unificado.
 *
 * Orquestra as seções de identificação, endereço, pagamento e resumo lateral, além das
 * telas dedicadas de pagamento via PIX e Boleto no canvas Y2K da vitrine.
 *
 * Usado em: CheckoutResponsiveView (desktop).
 */
import { Lock, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { AddressModule } from "@features/checkout/components/AddressModule";
import { BoletoPaymentScreen } from "@features/checkout/components/BoletoPaymentScreen";
import CheckoutHeader from "@features/checkout/components/CheckoutHeader";
import { IdentificationModule } from "@features/checkout/components/IdentificationModule";
import OrderSummarySidebar from "@features/checkout/components/OrderSummarySidebar";
import { PaymentModule } from "@features/checkout/components/PaymentModule";
import { PixPaymentScreen } from "@features/checkout/components/PixPaymentScreen";
import useCheckout from "@features/checkout/hooks/useCheckout";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

const CANVAS_CLASS =
  "min-h-screen w-full bg-brand-light-surface-0 px-4 py-12 pb-20 text-brand-black transition-colors sm:px-8 lg:px-20 dark:bg-brand-dark-surface-0 dark:text-brand-white";

const CANVAS_STYLE = {
  backgroundImage: "url('/backgrounds/bg-grid.svg')",
  backgroundPosition: "center",
  backgroundSize: "cover",
} as const;

export default function CheckoutContentPage() {
  const { t } = useTranslation(["checkout", "general"]);
  const router = useRouter();
  const {
    phase,
    total,
    pixDiscount,
    totalBeforePix,
    paymentMethod,
    cartMaxInstallments,
    isSubmitting,
    cardRetryCount,
    clearCardFields,
    submitCheckout,
  } = useCheckout({ onEmptyCart: () => router.push("/cart") });

  if (phase.status === "pix") {
    return (
      <div className={CANVAS_CLASS} style={CANVAS_STYLE}>
        <CheckoutHeader
          breadcrumb={{
            isActive: true,
            items: [{ navs: t("checkout.title"), url: "" }],
          }}
          icon={ShoppingBag}
          finishingOrder={false}
        />
        <PixPaymentScreen
          orderNumber={phase.orderNumber}
          orderId={phase.orderId}
          qrCodeBase64={phase.qrCodeBase64}
          pixCopyPaste={phase.pixCopyPaste}
          totalBRL={phase.totalBRL}
        />
      </div>
    );
  }

  if (phase.status === "boleto") {
    return (
      <div className={CANVAS_CLASS} style={CANVAS_STYLE}>
        <CheckoutHeader
          breadcrumb={{
            isActive: true,
            items: [{ navs: t("checkout.title"), url: "" }],
          }}
          icon={ShoppingBag}
          finishingOrder={false}
        />
        <BoletoPaymentScreen
          orderNumber={phase.orderNumber}
          orderId={phase.orderId}
          boletoUrl={phase.boletoUrl}
          barcode={phase.barcode}
          totalBRL={phase.totalBRL}
        />
      </div>
    );
  }

  return (
    <div className={CANVAS_CLASS} style={CANVAS_STYLE}>
      <CheckoutHeader
        breadcrumb={{
          isActive: true,
          items: [
            { navs: t("cart.title"), url: "/cart" },
            { navs: t("checkout.title"), url: "" },
          ],
        }}
        icon={ShoppingBag}
        finishingOrder={true}
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
        <form id="checkout-form" className="flex flex-col gap-6" onSubmit={submitCheckout}>
          <IdentificationModule />
          <AddressModule />
          <PaymentModule
            subtotal={total}
            retryCount={cardRetryCount}
            onRetry={clearCardFields}
            maxInstallments={cartMaxInstallments}
          />

          <Y2KButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            className="flex lg:hidden"
          >
            <Lock size={14} aria-hidden="true" />
            {isSubmitting ? t("general:status.processing") : t("actions.confirmOrder")}
          </Y2KButton>
        </form>

        <div className="sticky top-28 flex flex-col gap-4">
          <OrderSummarySidebar
            isFinished={true}
            isSubmitting={isSubmitting}
            paymentMethod={paymentMethod}
            pixDiscount={pixDiscount}
            totalBeforePix={totalBeforePix}
            maxInstallments={cartMaxInstallments}
          />
        </div>
      </div>
    </div>
  );
}
