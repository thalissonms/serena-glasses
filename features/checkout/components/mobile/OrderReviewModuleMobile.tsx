"use client";
/**
 * Component: OrderReviewModuleMobile — revisão final e envio do pedido no wizard mobile.
 *
 * Resume itens com miniaturas chanfradas, dados pessoais, endereço, pagamento, totais
 * em Y2KPrice e botão de confirmação dentro de um painel Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import Image from "next/image";
import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCartStore } from "@features/cart/store/cart.store";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { formatPrice } from "@features/products/utils/formatPrice";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import { SectionHeader } from "../SectionHeader";
import { MobileStepButton } from "./MobileStepButton";
import type { ParseKeys } from "i18next";

interface OrderReviewModuleMobileProps {
  subtotal: number;
  discount: number;
  pixDiscount?: number;
  totalBeforePix?: number;
  shippingPrice: number;
  total: number;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const METHOD_LABEL_KEY = {
  [PaymentMethod.Card]: "payment.card",
  [PaymentMethod.PIX]: "payment.pix",
  [PaymentMethod.Boleto]: "payment.boleto",
} as const satisfies Record<PaymentMethod, ParseKeys<"checkout">>;

export function OrderReviewModuleMobile({
  subtotal,
  discount,
  pixDiscount = 0,
  totalBeforePix,
  shippingPrice,
  total,
  onSubmit,
  isSubmitting,
}: OrderReviewModuleMobileProps) {
  const { t } = useTranslation(["checkout", "general"]);
  const { watch } = useCheckoutForm();
  const items = useCartStore((s) => s.items);
  const appliedCoupon = useCartStore((s) => s.appliedCoupon);
  const selectedShipping = useCartStore((s) => s.selectedShipping);

  const paymentMethod = watch("payment.method");
  const installments = watch("payment.installments");
  const identification = watch("identification");
  const address = watch("address");

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeader step={6} title={t("review.title")} />}
      />

      <div className="flex flex-col gap-4 px-3.5 pt-2 pb-5">
        <section className="flex flex-col gap-2.5 rounded-md border-2 border-brand-black/65 bg-brand-light-surface-0 p-3 dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
          <h3 className="font-mono text-[11px] font-black tracking-widest text-brand-pink uppercase dark:text-brand-pink-light">
            {t("sidebar.items")}
          </h3>
          {items.map((item) => (
            <div key={item.variantId} className="flex items-center gap-3">
              <div className="relative h-13 w-13 shrink-0 overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2 shadow-[2px_2px_0px] shadow-brand-purple/25 dark:border-brand-pink/60 dark:bg-brand-dark-surface-1">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="52px"
                  className="object-contain p-1"
                />
                <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-bl-sm border-b border-l border-brand-black bg-brand-pink font-mono text-[9px] font-black text-brand-white">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-poppins text-xs font-bold text-brand-black dark:text-brand-white">
                  {item.name}
                </p>
                <p className="font-inter text-[10px] text-brand-black/60 dark:text-brand-white/65">
                  {item.color?.name}
                </p>
              </div>
              <p className="shrink-0 font-mono text-xs font-black text-brand-black dark:text-brand-white">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-1 rounded-md border-2 border-brand-black/65 bg-brand-light-surface-0 p-3 font-poppins text-xs dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
          <h3 className="mb-0.5 font-mono text-[11px] font-black tracking-widest text-brand-pink uppercase dark:text-brand-pink-light">
            {t("identification.title")}
          </h3>
          <p className="font-bold text-brand-black dark:text-brand-white">
            {identification?.fullName}
          </p>
          <p className="text-brand-black/65 dark:text-brand-white/70">
            {identification?.email} · {identification?.phone}
          </p>
        </section>

        <section className="flex flex-col gap-1 rounded-md border-2 border-brand-black/65 bg-brand-light-surface-0 p-3 font-poppins text-xs dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
          <h3 className="mb-0.5 font-mono text-[11px] font-black tracking-widest text-brand-pink uppercase dark:text-brand-pink-light">
            {t("address.title")}
          </h3>
          <p className="font-bold text-brand-black dark:text-brand-white">
            {address?.street}, {address?.number}
            {address?.complement ? ` — ${address.complement}` : ""}
          </p>
          <p className="text-brand-black/65 dark:text-brand-white/70">
            {address?.neighborhood} · {address?.city}/{address?.state} ·{" "}
            {t("address.postalPrefix")} {address?.cep}
          </p>
        </section>

        <section className="flex flex-col gap-1 rounded-md border-2 border-brand-black/65 bg-brand-light-surface-0 p-3 font-poppins text-xs dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
          <h3 className="mb-0.5 font-mono text-[11px] font-black tracking-widest text-brand-pink uppercase dark:text-brand-pink-light">
            {t("payment.title")}
          </h3>
          <p className="font-bold text-brand-black dark:text-brand-white">
            {t(METHOD_LABEL_KEY[paymentMethod as PaymentMethod] ?? "payment.card")}
            {paymentMethod === PaymentMethod.Card &&
              installments &&
              Number(installments) > 1 &&
              ` · ${installments}x`}
          </p>
          {selectedShipping && (
            <p className="text-brand-black/65 dark:text-brand-white/70">
              {t("sidebar.shipping")}: {selectedShipping.name} ·{" "}
              {selectedShipping.price === 0
                ? t("general:status.free")
                : formatPrice(selectedShipping.price)}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-1.5 border-t-2 border-dashed border-brand-pink/70 pt-3 font-poppins text-sm">
          <div className="flex justify-between">
            <span className="text-brand-black/75 dark:text-brand-white/75">
              {t("sidebar.subtotal")}
            </span>
            <span className="font-mono font-bold text-brand-black dark:text-brand-white">
              {formatPrice(subtotal)}
            </span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-brand-success dark:text-green-400">
              <span>
                {t("sidebar.discount")}
                {appliedCoupon?.code ? ` (${appliedCoupon.code})` : ""}
              </span>
              <span className="font-mono font-bold">-{formatPrice(discount)}</span>
            </div>
          )}
          {pixDiscount > 0 && (
            <div className="flex justify-between text-brand-success dark:text-green-400">
              <span>{t("payment.pixDiscount")}</span>
              <span className="font-mono font-bold">-{formatPrice(pixDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-brand-black/75 dark:text-brand-white/75">
              {t("sidebar.shipping")}
            </span>
            <span className="font-mono font-bold text-brand-black dark:text-brand-white">
              {shippingPrice === 0 ? t("general:status.free") : formatPrice(shippingPrice)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t-2 border-brand-black/75 pt-2.5 dark:border-brand-pink/60">
            <span className="font-poppins text-sm font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
              {t("sidebar.total")}
            </span>
            <Y2KPrice
              cents={total}
              compareAtCents={pixDiscount > 0 ? totalBeforePix : null}
              size="md"
            />
          </div>
        </section>

        <MobileStepButton onClick={onSubmit} loading={isSubmitting}>
          <Lock size={14} strokeWidth={3} aria-hidden="true" />
          {t("actions.confirmOrder")}
        </MobileStepButton>
      </div>
    </Y2KPanel>
  );
}
