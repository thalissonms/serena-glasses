"use client";
/**
 * Component: WishlistPageContent — página desktop da lista de desejos no tema Y2K.
 *
 * Renderiza favoritos com ProductCardY2K completo, modal rápido de produto, badge de
 * contagem e estado vazio alinhados ao canvas da vitrine.
 *
 * Usado em: rota /wishlist (desktop).
 */
import { Heart, HeartCrack } from "lucide-react";
import { useTranslation } from "react-i18next";
import ProductCardY2K from "@features/products/components/ProductCardY2K";
import ProductModal from "@features/products/components/modal/ProductModal";
import { useProductModal } from "@features/products/store/productModal.store";
import { useWishlistProducts } from "@features/wishlist/hooks/useWishlist";
import PageTitle from "@shared/components/ui/PageTitle";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

export default function WishlistPageContent() {
  const { t } = useTranslation(["wishlist", "general", "checkout"]);
  const { data: items = [], isLoading } = useWishlistProducts();
  const { selectedProduct, isOpen } = useProductModal();
  const validItems = items.filter((item) => item.product !== null);

  return (
    <div
      className="min-h-screen w-full bg-brand-light-surface-0 px-4 py-12 pb-20 text-brand-black transition-colors sm:px-8 lg:px-20 dark:bg-brand-dark-surface-0 dark:text-brand-white"
      style={{
        backgroundImage: "url('/backgrounds/bg-grid.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
      role="region"
      aria-label={t("ariaLabel")}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <PageTitle title={t("title")} />
          <span className="inline-flex items-center gap-2 rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2 px-3.5 py-2 font-mono text-xs font-black tracking-widest text-brand-black uppercase shadow-[3px_3px_0px] shadow-brand-purple dark:border-brand-pink/80 dark:bg-brand-dark-surface-1 dark:text-brand-white dark:shadow-brand-pink/90">
            <Heart size={14} className="fill-brand-pink text-brand-pink" aria-hidden="true" />
            {validItems.length}
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,400px))] justify-center gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-3/4 w-full max-w-100 animate-pulse rounded-lg border-4 border-brand-black/15 bg-brand-light-surface-2 dark:border-brand-pink/20 dark:bg-brand-dark-surface-1"
              />
            ))}
          </div>
        ) : validItems.length === 0 ? (
          <Y2KPanel className="mx-auto max-w-lg">
            <Y2KPanelHeader
              left={
                <span className={Y2K_PANEL_TITLE_CLASS}>
                  {t("title")}
                </span>
              }
            />
            <div className="flex flex-col items-center p-12 text-center">
              <HeartCrack size={48} className="mb-4 text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
              <h2 className="mb-2 font-poppins text-xl font-black text-brand-black uppercase dark:text-brand-white">
                {t("empty.title")}
              </h2>
              <p className="mb-6 font-inter text-sm text-brand-black/65 dark:text-brand-white/70">
                {t("empty.description")}
              </p>
              <Y2KButton href="/products" variant="primary" size="lg">
                {t("checkout:cart.viewProducts")} →
              </Y2KButton>
            </div>
          </Y2KPanel>
        ) : (
          <ul
            className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,400px))] justify-center gap-6 p-0"
            aria-label={t("listAriaLabel")}
          >
            {validItems.map((item, i) => (
              <li key={item.id} className="group h-full">
                <ProductCardY2K product={item.product!} index={i} />
              </li>
            ))}
          </ul>
        )}

        {isOpen && selectedProduct && <ProductModal />}
      </div>
    </div>
  );
}
