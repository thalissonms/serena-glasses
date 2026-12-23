"use client";
/**
 * Component: CartPageContent — página desktop do carrinho de compras no tema Y2K.
 *
 * Exibe lista de itens em painéis chanfrados com ajuste de quantidade, remoção e resumo
 * lateral, reutilizando canvas em grade e primitivos Y2K da vitrine.
 *
 * Usado em: rota /cart (desktop).
 */
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import CheckoutHeader from "@features/checkout/components/CheckoutHeader";
import OrderSummarySidebar from "@features/checkout/components/OrderSummarySidebar";
import { SmartLink } from "@shared/components/SmartLink";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import type { CartItem } from "../types/cart.types";

export default function CartPageContent({
  items,
  removeItem,
  changeQty,
}: {
  items: CartItem[];
  removeItem: (variantId: string) => void;
  changeQty: (variantId: string, delta: number) => void;
}) {
  const { t } = useTranslation("checkout");

  return (
    <div
      className="min-h-screen w-full bg-brand-light-surface-0 px-4 py-12 pb-20 text-brand-black transition-colors sm:px-8 lg:px-20 dark:bg-brand-dark-surface-0 dark:text-brand-white"
      style={{
        backgroundImage: "url('/backgrounds/bg-grid.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <CheckoutHeader itemsAmount={items.length} />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-5">
          {items.length === 0 ? (
            <Y2KPanel>
              <Y2KPanelHeader
                left={
                  <span className={Y2K_PANEL_TITLE_CLASS}>
                    {t("cart.title")}
                  </span>
                }
              />
              <div className="flex flex-col items-center px-8 py-14 text-center">
                <ShoppingBag
                  size={44}
                  strokeWidth={1.75}
                  className="mb-4 text-brand-pink dark:text-brand-pink-light"
                  aria-hidden="true"
                />
                <p className="mb-1 font-poppins text-xl font-bold text-brand-black dark:text-brand-white">
                  {t("cart.emptyTitle")}
                </p>
                <p className="mb-8 font-inter text-sm text-brand-black/65 dark:text-brand-white/70">
                  {t("cart.emptyDesc")}
                </p>
                <Y2KButton href="/products" variant="primary" size="lg">
                  {t("cart.viewProducts")} →
                </Y2KButton>
              </div>
            </Y2KPanel>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-5 p-0" aria-label={t("cart.title")}>
              <AnimatePresence initial={false}>
                {items.map((item, i) => (
                  <m.li
                    key={item.variantId}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Y2KPanel>
                      <Y2KPanelHeader
                        left={
                          <SmartLink href={`/products/${item.slug}`} className="block min-w-0">
                            <h3 className="truncate font-mono text-lg font-black tracking-wider text-shadow-sm text-shadow-brand-light-surface-1/20 dark:text-shadow-brand-purple/50 text-brand-black uppercase transition-colors hover:text-brand-light-surface-0 sm:text-xl">
                              {item.name}
                            </h3>
                          </SmartLink>
                        }
                        right={
                          <ButtonIconY2K
                            icon={Trash2}
                            label={`${t("cart.removeItem")}: ${item.name}`}
                            variant="sm"
                            onClick={() => removeItem(item.variantId)}
                          />
                        }
                      />

                      <div className="grid grid-cols-[88px_1fr] items-center gap-4 px-4 pt-1 pb-4 sm:grid-cols-[112px_1fr]">
                        <SmartLink href={`/products/${item.slug}`}>
                          <div className="relative aspect-square overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/60 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/40">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="(max-width: 640px) 88px, 112px"
                              className="object-contain p-2"
                            />
                          </div>
                        </SmartLink>

                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-col items-start gap-2.5">
                            <div
                              className="flex items-center overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/40"
                              role="group"
                              aria-label={item.name}
                            >
                              <button
                                type="button"
                                onClick={() => changeQty(item.variantId, -1)}
                                aria-label={t("cart.decreaseQty")}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center border-r-2 border-brand-black/75 text-brand-black transition-colors hover:bg-brand-pink hover:text-brand-white dark:border-brand-pink/70 dark:text-brand-white"
                              >
                                <Minus size={12} strokeWidth={3} aria-hidden="true" />
                              </button>
                              <span
                                className="min-w-8 px-2 py-1 text-center font-mono text-xs font-black text-brand-black dark:text-brand-white"
                                aria-live="polite"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQty(item.variantId, 1)}
                                aria-label={t("cart.increaseQty")}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center border-l-2 border-brand-black/75 text-brand-black transition-colors hover:bg-brand-pink hover:text-brand-white dark:border-brand-pink/70 dark:text-brand-white"
                              >
                                <Plus size={12} strokeWidth={3} aria-hidden="true" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className="h-4 w-4 shrink-0 rounded-sm border-2 border-brand-black/75 dark:border-brand-white/60"
                                style={{ backgroundColor: item.color.hex }}
                                aria-hidden="true"
                              />
                              <span className="font-mono text-sm font-black tracking-wide text-brand-black dark:text-brand-white">
                                {item.color.name}
                              </span>
                            </div>
                          </div>

                          <Y2KPrice
                            cents={item.price * item.quantity}
                            compareAtCents={
                              item.compareAtPrice ? item.compareAtPrice * item.quantity : null
                            }
                            size="lg"
                          />
                        </div>
                      </div>
                    </Y2KPanel>
                  </m.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        <div className="sticky top-6 flex flex-col gap-4">
          <OrderSummarySidebar />
        </div>
      </div>
    </div>
  );
}
