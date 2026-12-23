"use client";
/**
 * Hook: useCheckoutPricing — deriva valores monetários e teto de parcelas no checkout.
 *
 * Aplica cupom, frete e desconto de 5% no PIX sobre o subtotal após cupom, mantendo
 * paridade exata com o cálculo server-side de createOrder.service.ts.
 *
 * Usado em: useCheckout e CheckoutMobileContent.
 */
import { useCartStore } from "@features/cart/store/cart.store";
import { calculatePixDiscount, PaymentMethod } from "@features/checkout/consts/checkout.const";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { useSiteSetting } from "@shared/hooks/useSiteSettings";
import { computeEffectiveInstallments } from "@shared/utils/effectiveInstallments";

export function useCheckoutPricing() {
  const { items, appliedCoupon, selectedShipping } = useCartStore();
  const { watch } = useCheckoutForm();
  const { data: installmentsBulk } = useSiteSetting("installments_bulk");
  const paymentMethod = watch("payment.method");

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartMaxInstallments = computeEffectiveInstallments(
    items.map((i) => ({ price: i.price, quantity: i.quantity, maxInstallments: i.maxInstallments ?? 1 })),
    installmentsBulk ?? null,
  );
  const discount = appliedCoupon?.discount_applied_cents ?? 0;
  const isFreeShippingCoupon = Boolean(
    appliedCoupon?.free_shipping || appliedCoupon?.discount_type === "free_shipping",
  );
  const shippingPrice = isFreeShippingCoupon ? 0 : (selectedShipping?.price ?? 0);
  const pixDiscount =
    paymentMethod === PaymentMethod.PIX ? calculatePixDiscount(subtotal - discount) : 0;
  const totalBeforePix = Math.max(0, subtotal - discount + shippingPrice);
  const total = Math.max(0, totalBeforePix - pixDiscount);

  return {
    subtotal,
    discount,
    pixDiscount,
    totalBeforePix,
    isFreeShippingCoupon,
    shippingPrice,
    total,
    cartMaxInstallments,
    paymentMethod,
  };
}
