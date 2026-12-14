"use client";
/**
 * Página desktop da lista de desejos autenticada/anônima com remoção e atalho para produto.
 */

import Image from "next/image";
import Link from "next/link";
import { Heart, HeartCrack, HeartMinus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useToggleWishlist, useWishlist } from "@features/wishlist/hooks/useWishlist";
import { formatPrice } from "@features/products/utils/formatPrice";

export default function WishlistPageContent() {
  const { t } = useTranslation(["wishlist", "general"]);
  const { data: items = [], isLoading } = useWishlist();
  const { mutate: toggle } = useToggleWishlist();
  const validItems = items.filter((item) => item.products !== null);

  return (
    <div
      className="min-h-screen bg-[#FFF0FA] dark:bg-brand-dark-surface-0 text-black dark:text-white py-12 px-4 sm:px-8 lg:px-20 transition-colors"
      role="region"
      aria-label={t("ariaLabel")}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-4 border-b-4 border-black dark:border-brand-pink pb-6 mb-8">
          <div className="flex items-center gap-3">
            <Heart size={28} className="text-brand-pink fill-brand-pink" aria-hidden="true" />
            <h1 className="font-jocham text-4xl sm:text-5xl uppercase tracking-wide">{t("title")}</h1>
          </div>
          <span className="font-poppins text-xs font-black uppercase tracking-widest px-3 py-1.5 border-2 border-black dark:border-brand-pink bg-white dark:bg-[#1a1a1a] shadow-[3px_3px_0_#000] dark:shadow-[3px_3px_0_#FF00B6]">
            {validItems.length}
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-3/4 bg-brand-pink/5 border-2 border-black/10 dark:border-brand-pink/15 animate-pulse"
              />
            ))}
          </div>
        ) : validItems.length === 0 ? (
          <div className="border-4 border-black dark:border-brand-pink shadow-[6px_6px_0_#000] dark:shadow-[6px_6px_0_#FF00B6] bg-white dark:bg-[#1a1a1a] p-16 text-center max-w-lg mx-auto">
            <HeartCrack size={48} className="mx-auto mb-4 text-brand-pink" aria-hidden="true" />
            <h2 className="font-poppins font-black text-xl uppercase mb-2">{t("empty.title")}</h2>
            <p className="font-inter text-sm text-gray-500 dark:text-gray-400 mb-6">{t("empty.description")}</p>
            <Link
              href="/products"
              className="inline-block font-poppins font-black text-xs uppercase tracking-widest bg-brand-pink text-white border-2 border-black px-6 py-3 shadow-[4px_4px_0_#000] hover:-translate-y-0.5 transition-all"
            >
              {t("general:actions.back")} →
            </Link>
          </div>
        ) : (
          <ul
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 list-none p-0 m-0"
            aria-label={t("listAriaLabel")}
          >
            {validItems.map((item) => {
              const product = item.products!;
              const img = [...product.product_images].sort((a, b) => a.position - b.position)[0];
              return (
                <li
                  key={item.id}
                  className="group relative bg-white dark:bg-[#1a1a1a] border-2 border-black dark:border-brand-pink shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#FF00B6] flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0_#FF00B6]"
                >
                  <button
                    type="button"
                    onClick={() => toggle({ productId: item.product_id, isWishlisted: true })}
                    aria-label={t("removeAriaLabel", { name: product.name })}
                    className="absolute top-3 right-3 z-10 p-2 bg-white dark:bg-[#0a0a0a] border-2 border-black dark:border-brand-pink text-black dark:text-white hover:bg-brand-pink hover:text-white transition-colors cursor-pointer"
                  >
                    <HeartMinus size={15} aria-hidden="true" />
                  </button>

                  <Link href={`/products/${product.slug}`} className="block">
                    <div className="relative aspect-square border-b-2 border-black dark:border-brand-pink/40 bg-pink-50 dark:bg-[#0a0a0a] overflow-hidden">
                      {img ? (
                        <Image
                          src={img.url}
                          alt={img.alt ?? product.name}
                          fill
                          sizes="(max-width: 1024px) 33vw, 25vw"
                          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-brand-pink/25 text-4xl font-jocham">
                          ✦
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h2 className="font-poppins font-bold text-sm text-black dark:text-white line-clamp-2 mb-2">
                        {product.name}
                      </h2>
                      <div className="flex items-baseline gap-2">
                        <span className="font-yellowtail text-2xl text-brand-pink leading-none">
                          {formatPrice(product.price)}
                        </span>
                        {product.compare_at_price && (
                          <span className="text-xs text-gray-400 font-inter line-through">
                            {formatPrice(product.compare_at_price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
