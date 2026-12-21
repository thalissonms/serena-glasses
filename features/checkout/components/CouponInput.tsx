"use client";
import { useState } from "react";
import { X, Tag, Loader2, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { y2kToast } from "@shared/lib/y2kToast";
import { useCartStore } from "@features/cart/store/cart.store";
import { formatPrice } from "@features/products/utils/formatPrice";

export default function CouponInput() {
  const { t } = useTranslation("checkout");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const items = useCartStore((s) => s.items);
  const appliedCoupon = useCartStore((s) => s.appliedCoupon);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  async function handleApply() {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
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
        y2kToast.error(data.error ?? t("coupon.invalidError"));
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
      y2kToast.success(t("coupon.appliedToast", { code: data.code }));
    } catch {
      y2kToast.error(t("coupon.validateError"));
    } finally {
      setLoading(false);
    }
  }

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between border-2 border-brand-pink bg-pink-50 dark:bg-brand-pink/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <Tag size={13} className="text-brand-pink shrink-0" />
          <div>
            <span className="font-poppins font-black text-xs text-brand-pink uppercase tracking-wider">
              {appliedCoupon.code}
            </span>
            <p className="font-inter text-[11px] text-gray-500 dark:text-gray-400">
              {appliedCoupon.discount_type === "free_shipping"
                ? t("coupon.freeShippingLabel")
                : `-${formatPrice(appliedCoupon.discount_applied_cents)}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={removeCoupon}
          className="text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
          aria-label={t("coupon.removeAriaLabel")}
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === "Enter" && handleApply()}
        placeholder={t("coupon.placeholder")}
        maxLength={40}
        className="min-w-0 flex-1 h-10 focus:shadow-[4px_4px_0] focus:shadow-brand-black border-2 border-black dark:border-brand-pink bg-white dark:bg-[#0a0a0a] text-black dark:text-white font-poppins text-xs font-semibold uppercase tracking-wider px-3 outline-none placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all duration-300"
      />
      <button
        type="button"
        onClick={handleApply}
        disabled={loading || !code.trim()}
        className="h-10 shrink-0 dark:border-brand-pink bg-brand-pink dark:bg-brand-pink shadow-[1px_1px_0] shadow-brand-black border-2 border-brand-black text-white font-poppins text-xs font-black uppercase tracking-wider px-3.5 hover:bg-brand-pink hover:shadow-[4px_4px_0] dark:hover:bg-white dark:hover:text-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-300"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={16} strokeWidth={3} />}
      </button>
    </div>
  );
}
