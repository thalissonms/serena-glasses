"use client";
/**
 * Component: CouponInput — campo de validação e sticker de cupom aplicado no checkout.
 *
 * Envia o código para `/api/checkout/coupon/validate`, atualiza o store do carrinho e
 * exibe feedback via toast no padrão Y2K da vitrine.
 *
 * Usado em: OrderSummarySidebar e CouponModuleMobile.
 */
import { useState } from "react";
import { Check, Tag, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCartStore } from "@features/cart/store/cart.store";
import { formatPrice } from "@features/products/utils/formatPrice";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { y2kToast } from "@shared/lib/y2kToast";

export default function CouponInput() {
  const { t } = useTranslation("checkout");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const items = useCartStore((s) => s.items);
  const appliedCoupon = useCartStore((s) => s.appliedCoupon);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  async function handleApply() {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/checkout/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: trimmed,
          items: items.map((i) => ({
            variantId: i.variantId,
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!data.ok) {
        const message = data.error ?? t("coupon.invalidError");
        setErrorMsg(message);
        y2kToast.error(message);
        return;
      }

      applyCoupon({
        coupon_id: data.coupon_id ?? "",
        code: data.code,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        discount_applied_cents: data.discount_applied_cents,
        free_shipping: Boolean(data.free_shipping),
      });
      setCode("");
      setErrorMsg(null);
      y2kToast.success(t("coupon.appliedToast", { code: data.code }));
    } catch {
      const message = t("coupon.validateError");
      setErrorMsg(message);
      y2kToast.error(message);
    } finally {
      setLoading(false);
    }
  }

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between rounded-md border-2 border-brand-pink bg-brand-pink-light/25 px-3 py-2 shadow-[2px_2px_0px] shadow-brand-purple dark:bg-brand-pink/15 dark:shadow-brand-pink/60">
        <div className="flex items-center gap-2">
          <Tag size={14} className="shrink-0 text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
          <div>
            <span className="font-mono text-xs font-black tracking-wider text-brand-pink uppercase dark:text-brand-pink-light">
              {appliedCoupon.code}
            </span>
            <p className="font-inter text-[11px] font-medium text-brand-black/70 dark:text-brand-white/75">
              {appliedCoupon.discount_type === "free_shipping"
                ? t("coupon.freeShippingLabel")
                : `-${formatPrice(appliedCoupon.discount_applied_cents)}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={removeCoupon}
          className="cursor-pointer rounded-sm p-1 text-brand-black/60 transition-colors hover:bg-brand-danger/15 hover:text-brand-danger dark:text-brand-white/70 dark:hover:text-red-300"
          aria-label={t("coupon.removeAriaLabel")}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={code}
          aria-label={t("coupon.placeholder")}
          aria-invalid={errorMsg ? true : undefined}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (errorMsg) setErrorMsg(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && handleApply()}
          placeholder={t("coupon.placeholder")}
          maxLength={40}
          className="h-10 min-w-0 flex-1 rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-3 font-poppins text-xs font-semibold tracking-wider text-brand-black uppercase shadow-[2px_2px_0px] shadow-brand-purple/20 transition-all duration-200 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-brand-black/40 placeholder:normal-case focus:border-brand-pink focus:shadow-[3px_3px_0px] focus:shadow-brand-purple dark:border-brand-pink/80 dark:bg-brand-dark-surface-0 dark:text-brand-white dark:placeholder:text-brand-white/35 dark:focus:shadow-brand-pink/70"
        />
        <Y2KButton
          type="button"
          variant="secondary"
          size="sm"
          loading={loading}
          disabled={!code.trim()}
          onClick={handleApply}
          ariaLabel={t("coupon.title")}
          className="h-10 shrink-0 px-3.5"
        >
          <Check size={16} strokeWidth={3} aria-hidden="true" />
        </Y2KButton>
      </div>
      {errorMsg && (
        <p role="alert" className="font-poppins text-xs font-semibold text-brand-danger dark:text-red-300">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
