"use client";
/**
 * Component: WishlistDropdown — popover rápido de favoritos na navbar desktop.
 *
 * Lista até 10 itens favoritados com indicador "+X" excedente, remoção rápida e botão
 * Y2KButton que navega via SmartLink para /wishlist.
 *
 * Usado em: NavActions.
 */
import Image from "next/image";
import clsx from "clsx";
import { Heart, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@features/products/utils/formatPrice";
import { useToggleWishlist, useWishlist } from "@features/wishlist/hooks/useWishlist";
import { SmartLink } from "@shared/components/SmartLink";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

const MAX_DROPDOWN_ITEMS = 10;

export function WishlistDropdown() {
  const { data: items = [], isLoading } = useWishlist();
  const { mutate: toggle } = useToggleWishlist();
  const { t } = useTranslation(["wishlist", "general"]);

  const validItems = items.filter((item) => item.products !== null);
  const visibleItems = validItems.slice(0, MAX_DROPDOWN_ITEMS);
  const remainingCount = Math.max(0, validItems.length - MAX_DROPDOWN_ITEMS);

  return (
    <div className="absolute top-full right-0 z-50 mt-3 w-80">
      <Y2KPanel>
      <Y2KPanelHeader
        left={<p className={clsx("truncate", Y2K_PANEL_TITLE_CLASS)}>{t("title")}</p>}
        right={
          <span className="inline-flex items-center rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-2 py-0.5 font-mono text-xs font-black text-brand-black shadow-[1px_1px_0px] shadow-brand-black/30 dark:bg-brand-dark-surface-0 dark:text-brand-white">
            {t("dropdown.itemCount", { count: validItems.length })}
          </span>
        }
      />

      {isLoading ? (
        <div className="p-8 text-center font-poppins text-sm text-brand-black/75 dark:text-brand-white/75">
          {t("general:status.loading")}
        </div>
      ) : validItems.length === 0 ? (
        <div className="p-8 text-center">
          <Heart
            size={32}
            className="mx-auto mb-3 text-brand-pink/50 dark:text-brand-pink-light/50"
            aria-hidden="true"
          />
          <p className="font-poppins text-sm text-brand-black/75 dark:text-brand-white/75">
            {t("dropdown.emptyTitle")}
          </p>
          <p className="mt-1 font-inter text-xs text-brand-black/60 dark:text-brand-white/40">
            {t("dropdown.emptyHint")}
          </p>
        </div>
      ) : (
        <div className="max-h-72 divide-y divide-brand-black/15 overflow-y-auto dark:divide-brand-pink/20">
          {visibleItems.map((item) => {
            const product = item.products!;
            const image = [...(product.product_images ?? [])].sort(
              (a, b) => a.position - b.position,
            )[0];

            return (
              <div
                key={item.id}
                className="group flex gap-3 p-3 transition-colors duration-200 hover:bg-brand-pink/10 dark:hover:bg-brand-pink/10"
              >
                <SmartLink href={`/products/${product.slug}`} className="shrink-0">
                  <div className="relative h-14 w-14 overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/25 dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
                    {image && (
                      <Image
                        src={image.url}
                        alt={image.alt ?? product.name}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    )}
                  </div>
                </SmartLink>

                <SmartLink href={`/products/${product.slug}`} className="flex min-w-0 flex-1">
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                    <p className="truncate font-poppins text-sm font-bold text-brand-black transition-colors duration-200 group-hover:text-brand-pink dark:text-brand-white dark:group-hover:text-brand-pink-light">
                      {product.name}
                    </p>
                    <p className="font-mono text-sm leading-none font-extrabold text-brand-black/75 transition-colors duration-200 group-hover:text-brand-black dark:text-brand-white/80 dark:group-hover:text-brand-white">
                      {formatPrice(Math.round(product.price))}
                    </p>
                  </div>
                </SmartLink>

                <button
                  type="button"
                  onClick={() => toggle({ productId: item.product_id, isWishlisted: true })}
                  className="shrink-0 cursor-pointer self-start rounded-sm p-1.5 text-brand-black/75 transition-colors hover:bg-brand-danger/15 hover:text-brand-danger dark:text-brand-white/75 dark:hover:text-red-300"
                  aria-label={t("removeAriaLabel", { name: product.name })}
                >
                  <X strokeWidth={2.5} size={14} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {remainingCount > 0 && (
        <div className="flex justify-center border-t-2 border-dashed border-brand-black/20 px-3 py-2 dark:border-brand-pink/35">
          <span className="inline-flex items-center rounded-md border-2 border-brand-black/75 bg-brand-yellow px-2.5 py-0.5 font-mono text-xs font-black tracking-wider text-brand-black uppercase shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/70 dark:bg-brand-purple dark:text-brand-white">
            {t("dropdown.moreCount", { count: remainingCount })}
          </span>
        </div>
      )}

      {validItems.length > 0 && (
        <div className="border-t-2 border-brand-black/25 p-3 dark:border-brand-pink/40">
          <Y2KButton href="/wishlist" variant="primary" size="default" fullWidth>
            <Heart size={16} aria-hidden="true" />
            {t("dropdown.viewAllFavorites")}
          </Y2KButton>
        </div>
      )}
      </Y2KPanel>
    </div>
  );
}
