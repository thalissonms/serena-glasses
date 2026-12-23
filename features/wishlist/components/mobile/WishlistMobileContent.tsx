"use client";
/**
 * Component: WishlistMobileContent — tela mobile da lista de desejos com swipe.
 *
 * Renderiza favoritos com ListItemMobile, ButtonIconY2K e skeleton alinhado aos tokens Y2K.
 *
 * Usado em: rota /wishlist (mobile).
 */
import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { HeartIcon } from "@heroicons/react/24/solid";
import { HeartCrack, HeartMinus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useWishlist, useToggleWishlist } from "@features/wishlist/hooks/useWishlist";
import { EmptyListMobile } from "@shared/components/ui/EmptyListMobile";
import { ListItemMobile } from "@shared/components/ui/ListItemMobile";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import ModalNavHeader from "@shared/navigation/components/mobile/modals/ModalNavHeader";
import { useSmartBack } from "@shared/navigation/hooks/useBackIntercept";

function SkeletonCard() {
  return (
    <div className="grid animate-pulse grid-cols-[80px_1fr] gap-3 rounded-md border-2 border-brand-black/15 bg-brand-light-surface-2 p-3 dark:border-brand-pink/20 dark:bg-brand-dark-surface-1">
      <div className="aspect-square rounded-sm bg-brand-pink/10" />
      <div className="flex flex-col gap-2 py-1">
        <div className="h-3 w-3/4 rounded-sm bg-brand-pink/10" />
        <div className="h-4 w-1/3 rounded-sm bg-brand-pink/15" />
        <div className="mt-auto h-8 rounded-sm bg-brand-pink/10" />
      </div>
    </div>
  );
}

export default function WishlistMobileContent() {
  const { t } = useTranslation(["wishlist", "general", "checkout"]);
  const handleBack = useSmartBack("/");
  const { data: items = [], isLoading } = useWishlist();
  const { mutate: toggle } = useToggleWishlist();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const validItems = items.filter((item) => item.products !== null);

  return (
    <div
      className="min-h-screen bg-brand-pink-light/60 dark:bg-brand-dark-surface-0 text-black dark:text-white"
      role="region"
      aria-label={t("ariaLabel")}
    >
      <ModalNavHeader
        pageToBack="/"
        onBack={handleBack}
        display={t("title")}
        Icon={HeartIcon}
        counter={validItems.length}
        buttons={{ labelBack: t("general:actions.back") }}
      />

      <div className="flex flex-col gap-3 p-3 pb-24">
        {!mounted || isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : validItems.length === 0 ? (
          <EmptyListMobile
            mainText={t("empty.title")}
            icon={<HeartCrack className="w-16 h-16 text-brand-pink dark:text-brand-pink-light" />}
            subText={t("empty.description")}
            action={
              <Y2KButton href="/products" variant="primary" size="lg">
                {t("checkout:cart.viewProducts")} →
              </Y2KButton>
            }
          />
        ) : (
          <ul className="flex flex-col gap-3 list-none p-0 m-0" aria-label={t("listAriaLabel")}>
            <AnimatePresence initial={false}>
              {validItems.map((item, idx) => {
                const product = item.products!;
                const img = [...product.product_images]
                  .sort((a, b) => a.position - b.position)[0];

                return (
                  <ListItemMobile
                    key={item.id}
                    href={`/products/${product.slug}`}
                    name={product.name}
                    price={product.price}
                    compareAtPrice={product.compare_at_price}
                    image={img ? { url: img.url, alt: img.alt } : null}
                    index={idx}
                    onSwipeAction={() => toggle({ productId: item.product_id, isWishlisted: true })}
                    icon={
                      <ButtonIconY2K
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggle({ productId: item.product_id, isWishlisted: true });
                        }}
                        label={t("removeAriaLabel", { name: product.name })}
                        icon={HeartMinus}
                        variant="sm"
                      />
                    }
                  />
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
