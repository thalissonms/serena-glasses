"use client";
/**
 * Component: CartMobileContent — tela mobile do carrinho com swipe e rodapé fixo Y2K.
 *
 * Lista itens com ListItemMobile e ButtonIconY2K, exibindo total e CTA glossy fixo acima
 * da navegação inferior quando há itens no carrinho.
 *
 * Usado em: rota /cart (mobile).
 */
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { AnimatePresence } from "framer-motion";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { ShoppingCartIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { useCartStore } from "@features/cart/store/cart.store";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { EmptyListMobile } from "@shared/components/ui/EmptyListMobile";
import { ListItemMobile } from "@shared/components/ui/ListItemMobile";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import ModalNavHeader from "@shared/navigation/components/mobile/modals/ModalNavHeader";

export default function CartMobileContent() {
  const { t } = useTranslation(["checkout", "general"]);
  const router = useRouter();

  const { items, removeItem, updateQuantity } = useCartStore();

  function changeQty(variantId: string, delta: number) {
    const item = items.find((i) => i.variantId === variantId);
    if (item) updateQuantity(variantId, item.quantity + delta);
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div
      className={clsx("min-h-screen text-brand-black dark:text-brand-white",
        "bg-brand-pink-light/60 dark:bg-brand-dark-surface-0"
      )}
      role="dialog"
      aria-modal="true"
      aria-label={t("cart.title")}
    >
      <ModalNavHeader
        pageToBack={"/products"}
        display={t("cart.title")}
        buttons={{ labelBack: t("general:actions.back") }}
        Icon={ShoppingCartIcon}
        counter={items.length > 0 ? items.length : undefined}
      />
      <div className="flex flex-col gap-3 p-3 pb-36">
        {items.length === 0 ? (
          <EmptyListMobile
            mainText={t("cart.emptyTitle")}
            subText={t("cart.emptyDesc")}
            icon={<ShoppingBag className="w-16 h-16 text-brand-pink dark:text-brand-pink-light" />}
            action={
              <Y2KButton href="/products" variant="primary" size="lg">
                {t("cart.viewProducts")} →
              </Y2KButton>
            }
          />
        ) : (
          <ul
            className="flex flex-col gap-3 list-none p-0 m-0"
            aria-label={t("cart.title")}
          >
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <ListItemMobile
                  key={item.variantId}
                  name={item.name}
                  price={item.price}
                  href={`/products/${item.slug}`}
                  compareAtPrice={item.compareAtPrice}
                  image={{ url: item.image, alt: item.name }}
                  color={item.color}
                  quantity={item.quantity}
                  onChangeQty={(delta) => changeQty(item.variantId, delta)}
                  onSwipeAction={() => removeItem(item.variantId)}
                  icon={
                    <ButtonIconY2K
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeItem(item.variantId);
                      }}
                      label={`${t("cart.removeItem")}: ${item.name}`}
                      icon={Trash2}
                      variant="sm"
                    />
                  }
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {items.length > 0 && (
        <footer className="fixed right-0 bottom-(--nav-bottom-height) left-0 z-50 rounded-t-md border-t-3 border-brand-black/80 bg-brand-light-surface-2 px-3 py-3 shadow-[0_-4px_0px] shadow-brand-purple/25 transition-[bottom] duration-300 ease-in-out dark:border-brand-pink/80 dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/25">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-poppins text-lg font-extrabold tracking-wide text-brand-black/80 uppercase dark:text-brand-white/85">
              {t("cart.total")}
            </span>
            <Y2KPrice cents={subtotal} size="md" />
          </div>
          <Y2KButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => router.push("/checkout")}
          >
            {t("cart.checkout")} <ArrowRight size={16} aria-hidden="true" />
          </Y2KButton>
        </footer>
      )}
    </div>
  );
}

