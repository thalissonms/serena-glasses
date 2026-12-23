"use client";
/**
 * Component: OrderSummarySidebar — resumo lateral chanfrado do carrinho e checkout.
 *
 * Exibe itens, cupom, subtotal, desconto, frete, total em Y2KPrice e botão principal de
 * avanço/confirmação dentro de um painel Y2K persistente.
 *
 * Usado em: CartPageContent e CheckoutContentPage.
 */
import Image from "next/image";
import clsx from "clsx";
import { ArrowRight, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCartStore } from "@features/cart/store/cart.store";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { formatInstallment, formatPrice } from "@features/products/utils/formatPrice";
import { SmartLink } from "@shared/components/SmartLink";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import CouponInput from "./CouponInput";

const OrderSummarySidebar = ({
  isFinished = false,
  isSubmitting = false,
  paymentMethod,
  pixDiscount = 0,
  totalBeforePix,
  maxInstallments,
}: {
  isFinished?: boolean;
  isSubmitting?: boolean;
  paymentMethod?: PaymentMethod;
  pixDiscount?: number;
  totalBeforePix?: number;
  maxInstallments?: number;
}) => {
  const { t } = useTranslation(["checkout", "general"]);
  const items = useCartStore((state) => state.items);
  const appliedCoupon = useCartStore((state) => state.appliedCoupon);
  const selectedShipping = useCartStore((state) => state.selectedShipping);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = appliedCoupon?.discount_applied_cents ?? 0;
  const isFreeShippingCoupon = Boolean(
    appliedCoupon?.free_shipping || appliedCoupon?.discount_type === "free_shipping",
  );
  const shippingPrice = isFreeShippingCoupon ? 0 : (selectedShipping?.price ?? 0);
  const computedTotalBeforePix = totalBeforePix ?? Math.max(0, subtotal - discount + shippingPrice);
  const total = Math.max(0, computedTotalBeforePix - pixDiscount);
  const minInstallments = items.length > 0 ? Math.min(...items.map((i) => i.maxInstallments)) : 1;
  const effectiveInstallments = maxInstallments ?? minInstallments;
  const installmentLabel =
    paymentMethod === PaymentMethod.PIX ? null : formatInstallment(total, effectiveInstallments);

  return (
    <div className="sticky top-6 flex flex-col gap-4">
      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <h2 className={Y2K_PANEL_TITLE_CLASS}>
              {t("sidebar.title")}
            </h2>
          }
        />

        <div className="px-5 pt-2 pb-6">
          {isFinished && items.length > 0 && (
            <div className="mb-4 flex flex-col gap-3">
              {items.map((item) => (
                <div key={item.variantId} className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/30 dark:border-brand-pink/60 dark:bg-brand-dark-surface-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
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
                      {item.color.name}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-brand-black dark:text-brand-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {isFinished && (
            <div className="mb-3">
              <CouponInput />
            </div>
          )}

          <div
            className={clsx(
              "flex flex-col gap-2 pt-3 font-poppins text-sm",
              isFinished &&
                items.length > 0 &&
                "border-t-2 border-dashed border-brand-black/25 dark:border-brand-pink/40",
            )}
          >
            <div className="flex justify-between">
              <span className="text-brand-black/70 dark:text-brand-white/75">
                {t("sidebar.subtotal")}
              </span>
              <span className="font-mono font-bold text-brand-black dark:text-brand-white">
                {formatPrice(subtotal)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-brand-pink dark:text-brand-pink-light">
                <span className="font-semibold">{t("sidebar.discount")}</span>
                <span className="font-mono font-bold">-{formatPrice(discount)}</span>
              </div>
            )}

            {pixDiscount > 0 && (
              <div className="flex justify-between text-brand-success dark:text-green-400">
                <span className="font-semibold">{t("payment.pixDiscount")}</span>
                <span className="font-mono font-bold">-{formatPrice(pixDiscount)}</span>
              </div>
            )}

            <div className="flex justify-between gap-2">
              <span className="text-brand-black/70 dark:text-brand-white/75">
                {t("sidebar.shipping")}
              </span>
              {!selectedShipping && !isFreeShippingCoupon ? (
                <span className="text-xs font-normal text-brand-black/50 dark:text-brand-white/50">
                  {isFinished ? t("shipping.calculateAtAddress") : "-"}
                </span>
              ) : shippingPrice === 0 ? (
                <span className="flex items-center gap-1.5">
                  {selectedShipping &&
                    selectedShipping.original_price > 0 &&
                    !isFreeShippingCoupon && (
                      <span className="font-inter text-xs text-brand-black/45 line-through dark:text-brand-white/45">
                        {formatPrice(selectedShipping.original_price)}
                      </span>
                    )}
                  {isFreeShippingCoupon &&
                    selectedShipping &&
                    selectedShipping.price > 0 && (
                      <span className="font-inter text-xs text-brand-black/45 line-through dark:text-brand-white/45">
                        {formatPrice(selectedShipping.price)}
                      </span>
                    )}
                  <span className="font-mono text-xs font-black text-brand-success uppercase dark:text-green-400">
                    {t("general:status.free")}
                  </span>
                </span>
              ) : (
                <span className="font-mono font-bold text-brand-black dark:text-brand-white">
                  {formatPrice(shippingPrice)}
                </span>
              )}
            </div>
          </div>

          <div
            className={clsx(
              "mt-3 flex items-center justify-between border-t-2 border-brand-black/75 pt-3 dark:border-brand-pink/60",
              installmentLabel ? "mb-1" : "mb-5",
            )}
          >
            <span className="font-poppins text-sm font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
              {t("sidebar.total")}
            </span>
            <Y2KPrice
              cents={total}
              compareAtCents={pixDiscount > 0 ? computedTotalBeforePix : null}
              size="md"
            />
          </div>

          {installmentLabel && (
            <p className="mb-5 text-right font-inter text-[11px] text-brand-black/60 dark:text-brand-white/65">
              {t("sidebar.orInstallments", { label: installmentLabel })}
            </p>
          )}

          {isFinished ? (
            <Y2KButton
              type="submit"
              form="checkout-form"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              className="hidden lg:inline-flex"
            >
              <Lock size={14} aria-hidden="true" />
              {isSubmitting ? t("general:status.processing") : t("actions.confirmOrder")}
            </Y2KButton>
          ) : (
            <div className="flex flex-col gap-4">
              <Y2KButton
                href={items.length > 0 ? "/checkout" : undefined}
                variant="primary"
                size="lg"
                fullWidth
                disabled={items.length <= 0}
              >
                {t("sidebar.finishOrder")} <ArrowRight size={16} aria-hidden="true" />
              </Y2KButton>
              <SmartLink
                href="/products"
                className="text-center font-poppins text-xs font-bold tracking-widest text-brand-black/65 uppercase transition-colors hover:text-brand-pink dark:text-brand-white/70 dark:hover:text-brand-pink-light"
              >
                ← {t("general:actions.continueShopping")}
              </SmartLink>
            </div>
          )}
        </div>
      </Y2KPanel>

      <div className="inline-flex items-center justify-center gap-2 self-center rounded-md border-2 border-brand-black/60 bg-brand-light-surface-2/90 px-3 py-1.5 text-brand-black/75 shadow-[2px_2px_0px] shadow-brand-purple/30 dark:border-brand-pink/50 dark:bg-brand-dark-surface-1/90 dark:text-brand-white/75">
        <Lock size={12} className="text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
        <span className="font-mono text-[11px] font-bold tracking-wider uppercase">
          {t("sidebar.securePayment")}
        </span>
      </div>
    </div>
  );
};

export default OrderSummarySidebar;
