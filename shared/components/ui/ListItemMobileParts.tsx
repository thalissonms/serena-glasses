"use client";
/**
 * Component: ListItemMobileParts — mídia, informações e seletor de quantidade mobile.
 *
 * Exibe imagem, título, cor, valor total destacado no carrinho e controle de quantidade
 * ampliado para toque confortável em telas pequenas.
 *
 * Usado em: ListItemMobile (cart, wishlist e search mobile).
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
  const isCartItem = quantity !== undefined;

  return (
    <div className="flex gap-1.5">
      <div
        className={clsx(
          "relative isolate ml-px shrink-0 overflow-hidden border-r-2 border-brand-black/5",
          isCartItem ? "min-h-24 w-22 self-stretch" : "h-20 w-20",
        )}
      >
        <div className="absolute bottom-0 left-0 z-2 h-full w-full bg-linear-to-t from-brand-black/5 via-transparent to-brand-black/5" />
        {image ? (
          <Image src={image.url} alt={image.alt ?? name} fill sizes={isCartItem ? "88px" : "80px"} className="object-cover -z-1" />
        ) : (
          <span className="absolute inset-0 z-1 flex items-center justify-center font-jocham text-xl text-brand-pink/20">
            ✦
          </span>
        )}
      </div>

      <div className="flex flex-col justify-center py-1.5">
        <p
          className={clsx(
            "truncate font-poppins text-base leading-tight font-bold text-brand-pink dark:text-brand-pink-light",
            "[-webkit-text-stroke:0.5px_rgba(18,18,18,1)] [text-stroke:0.5px_rgba(18,18,18,1)] dark:[-webkit-text-stroke:0.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]",
            "text-shadow-[1px_1px_0px] text-shadow-brand-black",
          )}
        >
          {name}
        </p>
        {color && (
          <div className="mt-0.5 flex items-center gap-1">
            <span
              className="h-2.5 w-2.5 rounded-full border border-brand-black/20"
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            <span className="font-inter text-[10px] text-brand-black/60 dark:text-brand-white/60">
              {color.name}
            </span>
          </div>
        )}
        <div className="mt-1 flex flex-col items-baseline justify-end gap-1">
          <span
            className={clsx(
              "font-family-jocham leading-none text-brand-yellow",
              isCartItem ? "text-2xl" : "text-lg",
              "[-webkit-text-stroke:0.5px_rgba(255,0,182,1)] [text-stroke:0.5px_rgba(255,0,182,1)] dark:[-webkit-text-stroke:0.5px_rgba(155,0,255,0.75)] dark:[text-stroke:1.5px_rgba(155,0,255,0.75)]",
            )}
          >
            {formatPrice(price * (quantity || 1))}
          </span>
          {showCompareAt && compareAtPrice && compareAtPrice > 0 && (
            <span className="font-inter text-[10px] text-brand-black/30 line-through dark:text-brand-white/40">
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
      className="mr-1 flex items-center overflow-hidden rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/40"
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
        className="flex h-9 w-9 cursor-pointer items-center justify-center border-r-2 border-brand-black/80 text-brand-black transition-colors hover:bg-brand-pink hover:text-white dark:border-brand-pink/70 dark:text-brand-white"
      >
        <Minus size={14} strokeWidth={3} aria-hidden="true" />
      </button>
      <span className="min-w-8 px-2 text-center font-mono text-sm font-black text-brand-black dark:text-brand-white">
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
        className="flex h-9 w-9 cursor-pointer items-center justify-center border-l-2 border-brand-black/80 text-brand-black transition-colors hover:bg-brand-pink hover:text-white dark:border-brand-pink/70 dark:text-brand-white"
      >
        <Plus size={14} strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
