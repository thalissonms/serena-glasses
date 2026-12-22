"use client";
/**
 * Component: ShippingOptions — seletor chanfrado de opções de frete no checkout.
 *
 * Exibe estados de carregamento, erro ou lista de transportadoras com destaque Y2K para
 * a opção selecionada no store do carrinho.
 *
 * Usado em: AddressModule e AddressModuleMobile.
 */
import clsx from "clsx";
import { AlertCircle, Loader2, RefreshCw, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCartStore } from "@features/cart/store/cart.store";
import { formatPrice } from "@features/products/utils/formatPrice";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import type { ShippingQuoteOption } from "@shared/lib/melhor-envio/types";

interface ShippingOptionsProps {
  options: ShippingQuoteOption[];
  loading: boolean;
  error: string | null;
  onSelect?: (option: ShippingQuoteOption) => void;
  onRetry?: () => void;
}

export function ShippingOptions({ options, loading, error, onSelect, onRetry }: ShippingOptionsProps) {
  const { t } = useTranslation(["checkout", "general"]);
  const selectedShipping = useCartStore((s) => s.selectedShipping);
  const setSelectedShipping = useCartStore((s) => s.setSelectedShipping);

  const handleSelect = (opt: ShippingQuoteOption) => {
    setSelectedShipping(opt);
    onSelect?.(opt);
  };

  if (loading) {
    return (
      <div className="mt-4 flex items-center gap-2 font-poppins text-xs text-brand-black/65 sm:col-span-2 dark:text-brand-white/70">
        <Loader2 size={13} className="shrink-0 animate-spin text-brand-pink" aria-hidden="true" />
        {t("shipping.calculating")}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-brand-danger bg-brand-danger/10 px-3 py-2 font-poppins text-xs font-semibold text-brand-danger sm:col-span-2 dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-300"
      >
        <span className="flex items-center gap-2">
          <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
          {error}
        </span>
        {onRetry && (
          <Y2KButton type="button" variant="ghost" size="sm" onClick={onRetry}>
            <RefreshCw size={12} aria-hidden="true" />
            {t("shipping.retry")}
          </Y2KButton>
        )}
      </div>
    );
  }

  if (options.length === 0) return null;

  return (
    <div className="mt-4 flex flex-col gap-2.5 sm:col-span-2">
      <p className="font-mono text-[11px] font-extrabold tracking-widest text-brand-black/75 uppercase dark:text-brand-pink-light">
        {t("shipping.optionsTitle")}
      </p>
      {options.map((opt) => {
        const selected = selectedShipping?.id === opt.id;
        return (
          <label
            key={opt.id}
            className={clsx(
              "flex cursor-pointer items-center gap-3 rounded-md border-2 p-3 transition-all duration-200 focus-within:ring-2 focus-within:ring-brand-pink focus-within:ring-offset-2 dark:focus-within:ring-offset-brand-dark-surface-1",
              selected
                ? "border-brand-pink bg-brand-pink-light/30 shadow-[3px_3px_0px] shadow-brand-purple dark:bg-brand-pink/15 dark:shadow-brand-pink/70"
                : "border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/20 hover:border-brand-pink dark:border-brand-white/25 dark:bg-brand-dark-surface-0 dark:hover:border-brand-pink",
            )}
          >
            <input
              type="radio"
              name="shipping-option"
              checked={selected}
              onChange={() => handleSelect(opt)}
              className="sr-only"
            />
            <Truck
              size={16}
              className={clsx("shrink-0", selected ? "text-brand-pink dark:text-brand-pink-light" : "text-brand-black/45 dark:text-brand-white/50")}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="font-poppins text-xs font-bold text-brand-black dark:text-brand-white">{opt.name}</p>
              <p className="font-inter text-[11px] text-brand-black/65 dark:text-brand-white/70">{opt.company_name}</p>
              <p className="font-inter text-[10px] text-brand-black/55 dark:text-brand-white/55">
                {t("shipping.deliveryDays", { count: Math.max(1, opt.delivery_days) })}
              </p>
            </div>
            <div className="shrink-0 text-right">
              {opt.price === 0 ? (
                <div>
                  {opt.original_price > 0 && (
                    <p className="font-inter text-[11px] text-brand-black/45 line-through dark:text-brand-white/45">
                      {formatPrice(opt.original_price)}
                    </p>
                  )}
                  <p className="font-mono text-xs font-black text-brand-success uppercase dark:text-green-400">
                    {t("general:status.free")}
                  </p>
                </div>
              ) : (
                <p className="font-mono text-xs font-extrabold text-brand-black dark:text-brand-white">
                  {formatPrice(opt.price)}
                </p>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
