"use client";
/**
 * Subcomponentes de mídia e controle de quantidade para itens de lista mobile.
 */

import Image from "next/image";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@features/products/utils/formatPrice";

export function ListItemMobileInfo({
  name,
  price,
  compareAtPrice,
  image,
  color,
  quantity,
  showCompareAt,
}: {
  name: string;
  price: number;
  compareAtPrice?: number | null;
  image?: { url: string; alt?: string | null } | null;
  color?: { name: string; hex: string };
  quantity?: number;
  showCompareAt: boolean;
}) {
  return (
    <div className="flex gap-1.5">
      <div className="relative isolate w-20 h-20 shrink-0 overflow-hidden border-r-2 border-brand-black/5 ml-px">
        <div className="z-2 w-20 h-20 absolute bottom-0 left-0 bg-linear-to-t from-brand-black/5 via-transparent to-brand-black/5" />
        {image ? (
          <Image src={image.url} alt={image.alt ?? name} fill sizes="80px" className="object-cover -z-1" />
        ) : (
          <span className="absolute z-1 inset-0 flex items-center justify-center text-brand-pink/20 text-xl font-jocham">
            ✦
          </span>
        )}
      </div>

      <div className="py-1.5 flex flex-col justify-center">
        <p
          className={clsx(
            "font-poppins font-bold text-base text-brand-pink dark:text-brand-pink-light leading-tight truncate",
            "[-webkit-text-stroke:0.5px_rgba(18,18,18,1)] [text-stroke:0.5px_rgba(18,18,18,1)] dark:[-webkit-text-stroke:0.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]",
            "text-shadow-[1px_1px_0px] text-shadow-brand-black",
          )}
        >
          {name}
        </p>
        {color && (
          <div className="flex items-center gap-1 mt-0.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-brand-black/20"
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            <span className="text-[10px] text-brand-black/60 dark:text-brand-white/60 font-inter">
              {color.name}
            </span>
          </div>
        )}
        <div className="flex flex-col items-baseline justify-end gap-1 mt-1">
          <span
            className={clsx(
              "font-family-jocham text-lg text-brand-yellow leading-none",
              "[-webkit-text-stroke:0.5px_rgba(255,0,182,1)] [text-stroke:0.5px_rgba(255,0,182,1)] dark:[-webkit-text-stroke:0.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]",
            )}
          >
            {formatPrice(price * (quantity || 1))}
          </span>
          {showCompareAt && compareAtPrice && compareAtPrice > 0 && (
            <span className="text-[10px] text-brand-black/30 dark:text-brand-white/40 font-inter line-through">
              {formatPrice(compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function ListItemMobileQuantity({
  name,
  quantity,
  onChangeQty,
}: {
  name: string;
  quantity: number;
  onChangeQty: (delta: number) => void;
}) {
  const { t } = useTranslation("checkout");

  return (
    <div
      className="flex items-center border border-brand-black dark:border-brand-pink/50 rounded-sm bg-brand-light-surface-0 dark:bg-brand-dark-surface-0 shadow-[1px_1px_0] shadow-brand-black mr-1"
      role="group"
      aria-label={name}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        aria-label={t("cart.decreaseQty")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onChangeQty(-1);
        }}
        className="px-1.5 py-0.5 hover:bg-brand-pink hover:text-white transition-colors border-r border-brand-black dark:border-brand-pink/50 cursor-pointer"
      >
        <Minus size={10} />
      </button>
      <span className="px-2 py-0.5 font-poppins font-bold text-[10px] min-w-6 text-center text-brand-black dark:text-brand-white">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={t("cart.increaseQty")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onChangeQty(1);
        }}
        className="px-1.5 py-0.5 hover:bg-brand-pink hover:text-white transition-colors border-l border-brand-black dark:border-brand-pink/50 cursor-pointer"
      >
        <Plus size={10} />
      </button>
    </div>
  );
}
