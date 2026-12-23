"use client";
/**
 * Component: CheckoutMobileContent — wizard mobile de checkout em etapas no tema Y2K.
 *
 * Coordena os 6 passos com indicador chanfrado, transições horizontais e telas de PIX/Boleto
 * mantendo navegação de retorno e respiro inferior acima da NavBottom.
 *
 * Usado em: CheckoutResponsiveView (mobile).
 */
import clsx from "clsx";
import { AnimatePresence } from "framer-motion";
import { ShoppingBagIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { BoletoPaymentScreen } from "@features/checkout/components/BoletoPaymentScreen";
import { PixPaymentScreen } from "@features/checkout/components/PixPaymentScreen";
import { AddressModuleMobile } from "@features/checkout/components/mobile/AddressModuleMobile";
import { CouponModuleMobile } from "@features/checkout/components/mobile/CouponModuleMobile";
import { IdentificationModuleMobile } from "@features/checkout/components/mobile/IdentificationModuleMobile";
import { InstallmentsModuleMobile } from "@features/checkout/components/mobile/InstallmentsModuleMobile";
import { OrderReviewModuleMobile } from "@features/checkout/components/mobile/OrderReviewModuleMobile";
import { PaymentModuleMobile } from "@features/checkout/components/mobile/PaymentModuleMobile";
import { StepSlide } from "@features/checkout/components/mobile/StepSlide";
import { useCheckoutDraft } from "@features/checkout/hooks/useCheckoutDraft";
import { useCheckoutPricing } from "@features/checkout/hooks/useCheckoutPricing";
import { useCheckoutSteps } from "@features/checkout/hooks/useCheckoutSteps";
import { useCheckoutSubmission } from "@features/checkout/hooks/useCheckoutSubmission";
import { useEmptyCartGuard } from "@features/checkout/hooks/useEmptyCartGuard";
import ModalNavHeader from "@shared/navigation/components/mobile/modals/ModalNavHeader";

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5 px-6 py-3" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={clsx(
            "h-2 rounded-full transition-all duration-200",
            i === current
              ? "w-7 border border-brand-black/80 bg-brand-pink shadow-[1px_1px_0px] shadow-brand-purple"
              : i < current
                ? "w-3.5 border border-brand-black/40 bg-brand-purple/70 dark:border-brand-white/20 dark:bg-brand-pink/60"
                : "w-3 bg-brand-black/15 dark:bg-brand-white/25",
          )}
        />
      ))}
    </div>
  );
}

export default function CheckoutMobileContent() {
  const { t } = useTranslation(["checkout", "general"]);
  const router = useRouter();
  const {
    subtotal,
    discount,
    pixDiscount,
    totalBeforePix,
    isFreeShippingCoupon,
    shippingPrice,
    total,
    cartMaxInstallments,
  } = useCheckoutPricing();

  const {
    step,
    direction,
    currentIndex,
    totalSteps,
    isFirst,
    goNext,
    goPrev,
    goTo,
  } = useCheckoutSteps({ maxInstallments: cartMaxInstallments });

  const { clearDraft } = useCheckoutDraft({ step, onRestoreStep: goTo });

  const { markCompleting } = useEmptyCartGuard(() => router.replace("/products"));

  const {
    phase,
    isSubmitting,
    cardRetryCount,
    clearCardFields,
    submitCheckout,
  } = useCheckoutSubmission({
    total,
    isFreeShippingCoupon,
    clearDraft,
    onComplete: markCompleting,
  });

  if (phase.status === "pix" || phase.status === "boleto") {
    return (
      <div className="min-h-screen bg-brand-pink-light/60 pb-28 text-brand-black dark:bg-brand-dark-surface-0 dark:text-brand-white">
        <ModalNavHeader
          pageToBack="/products"
          onBack={() => router.back()}
          display={t("checkout.title")}
          Icon={ShoppingBagIcon}
          buttons={{ labelBack: t("general:actions.back") }}
        />
        {phase.status === "pix" ? (
          <PixPaymentScreen {...phase} />
        ) : (
          <BoletoPaymentScreen {...phase} />
        )}
      </div>
    );
  }

  const handleBack = () => {
    if (isFirst) router.back();
    else goPrev();
  };

  return (
    <div
      className="min-h-screen bg-brand-pink-light/60 text-brand-black dark:bg-brand-dark-surface-0 dark:text-brand-white"
      role="dialog"
      aria-modal="true"
      aria-label={t("checkout.title")}
    >
      <ModalNavHeader
        pageToBack="/products"
        onBack={handleBack}
        display={t("checkout.title")}
        Icon={ShoppingBagIcon}
        buttons={{ labelBack: t("general:actions.back") }}
      />
      <StepIndicator current={currentIndex} total={totalSteps} />

      <div className="relative overflow-x-clip px-3 pt-1 pb-28">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          {step === "address" && (
            <StepSlide key="address" direction={direction}>
              <AddressModuleMobile nextStep={goNext} />
            </StepSlide>
          )}
          {step === "identification" && (
            <StepSlide key="identification" direction={direction}>
              <IdentificationModuleMobile nextStep={goNext} />
            </StepSlide>
          )}
          {step === "payment" && (
            <StepSlide key="payment" direction={direction}>
              <PaymentModuleMobile
                nextStep={goNext}
                retryCount={cardRetryCount}
                onRetry={clearCardFields}
              />
            </StepSlide>
          )}
          {step === "coupon" && (
            <StepSlide key="coupon" direction={direction}>
              <CouponModuleMobile nextStep={goNext} />
            </StepSlide>
          )}
          {step === "installments" && (
            <StepSlide key="installments" direction={direction}>
              <InstallmentsModuleMobile
                nextStep={goNext}
                subtotal={total}
                maxInstallments={cartMaxInstallments}
              />
            </StepSlide>
          )}
          {step === "review" && (
            <StepSlide key="review" direction={direction}>
              <OrderReviewModuleMobile
                subtotal={subtotal}
                discount={discount}
                pixDiscount={pixDiscount}
                totalBeforePix={totalBeforePix}
                shippingPrice={shippingPrice}
                total={total}
                onSubmit={submitCheckout}
                isSubmitting={isSubmitting}
              />
            </StepSlide>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
