"use client";
/**
 * Component: WishlistPageContent — página desktop da lista de desejos no tema Y2K.
 *
 * Exibe favoritos em cards chanfrados replicando ProductCardY2K com remoção rápida no
 * cabeçalho, estados de loading e lista vazia alinhados ao canvas da vitrine.
 *
 * Usado em: rota /wishlist (desktop).
 */
import Image from "next/image";
import Link from "next/link";
import { Heart, HeartCrack, HeartMinus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useToggleWishlist, useWishlist } from "@features/wishlist/hooks/useWishlist";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import PageTitle from "@shared/components/ui/PageTitle";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";

export default function WishlistPageContent() {
  const { t } = useTranslation(["wishlist", "general"]);
  const { data: items = [], isLoading } = useWishlist();
  const { mutate: toggle } = useToggleWishlist();
  const validItems = items.filter((item) => item.products !== null);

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
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-3/4 animate-pulse rounded-lg border-4 border-brand-black/15 bg-brand-light-surface-2 dark:border-brand-pink/20 dark:bg-brand-dark-surface-1"
              />
            ))}
          </div>
        ) : validItems.length === 0 ? (
          <Y2KPanel className="mx-auto max-w-lg">
            <Y2KPanelHeader
              left={
                <span className="font-mono text-xs font-extrabold tracking-widest text-brand-black uppercase">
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
                {t("general:actions.back")} →
              </Y2KButton>
            </div>
          </Y2KPanel>
        ) : (
          <ul
            className="m-0 grid list-none grid-cols-2 gap-6 p-0 md:grid-cols-3 lg:grid-cols-4"
            aria-label={t("listAriaLabel")}
          >
            {validItems.map((item) => {
              const product = item.products!;
              const img = [...product.product_images].sort((a, b) => a.position - b.position)[0];
              return (
                <li key={item.id} className="group">
                  <Y2KPanel className="h-full transition-transform duration-200 hover:-translate-y-1">
                    <Y2KPanelHeader
                      left={
                        <Heart size={16} className="fill-brand-black/80 text-brand-black/80" aria-hidden="true" />
                      }
                      right={
                        <ButtonIconY2K
                          icon={HeartMinus}
                          label={t("removeAriaLabel", { name: product.name })}
                          variant="sm"
                          onClick={() => toggle({ productId: item.product_id, isWishlisted: true })}
                        />
                      }
                    />

                    <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col px-3 pt-1 pb-4">
                      <div className="relative mb-3 aspect-square overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 dark:border-brand-pink/50 dark:bg-brand-dark-surface-0">
                        {img ? (
                          <Image
                            src={img.url}
                            alt={img.alt ?? product.name}
                            fill
                            sizes="(max-width: 1024px) 33vw, 25vw"
                            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center font-jocham text-4xl text-brand-pink/30">
                            ✦
                          </div>
                        )}
                      </div>

                      <h2 className="mb-3 line-clamp-2 font-poppins text-sm font-bold text-brand-black transition-colors group-hover:text-brand-pink dark:text-brand-white dark:group-hover:text-brand-pink-light">
                        {product.name}
                      </h2>

                      <div className="mt-auto flex justify-end">
                        <Y2KPrice
                          cents={product.price}
                          compareAtCents={product.compare_at_price}
                          size="md"
                        />
                      </div>
                    </Link>
                  </Y2KPanel>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
