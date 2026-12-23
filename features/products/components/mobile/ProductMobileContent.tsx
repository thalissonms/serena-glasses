"use client";
/**
 * Component: ProductMobileContent — tela mobile de detalhes do produto no tema Y2K.
 *
 * Exibe galeria polaroid em moldura Y2K, painel de resumo com preço/cores/favoritos,
 * garantias, descrição completa e barra fixa inferior no padrão de CartMobileContent.
 *
 * Usado em: ProductModalContent (rota /products/[slug] e modal @modal).
 */
import { useCallback, useState } from "react";
import { CreditCardIcon, SparklesIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import { PolaroidProductImage } from "@features/products/components/mobile/PolaroidProductImages";
import ProductActionsMobile from "@features/products/components/mobile/ProductActionsMobile";
import type { Product } from "@features/products/types/product.types";
import { getPrimaryTag } from "@features/products/utils/getPrimaryTag";
import { shareProduct } from "@features/products/utils/polaroidCard.utils";
import { WishlistButtonY2K } from "@features/wishlist/components/WishlistButtonY2K";
import {
  Y2K_PANEL_TITLE_MOBILE_CLASS,
  Y2KPanel,
  Y2KPanelHeader,
} from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import ModalNavHeader from "@shared/navigation/components/mobile/modals/ModalNavHeader";
import { discountPercentage, formatInstallment } from "../../utils/formatPrice";
import { ProductBadgeY2K } from "../ProductBadge";
import ProductColorSelect from "../ProductColorSelect";
import ProductDelivery from "../ProductDelivery";
import ProductDescription from "../ProductDescription";
import type { ReviewItem } from "../ProductReviews";

export default function ProductMobileContent({
  product,
  reviews,
}: {
  product: Product;
  reviews?: ReviewItem[];
}) {
  const { t, i18n } = useTranslation(["products", "general"]);
  const uniqueColors = product.variants.filter(
    (v, i, arr) => arr.findIndex((x) => x.color.slug === v.color.slug) === i,
  );
  const firstInStock = uniqueColors.findIndex((v) => v.inStock);
  const [selectedColor, setSelectedColor] = useState(firstInStock >= 0 ? firstInStock : 0);

  const handleShare = useCallback(
    () => shareProduct(product.slug, product.name),
    [product.slug, product.name],
  );

  const primaryTag = getPrimaryTag(product, i18n.language);
  const installment = formatInstallment(product.price, product.maxInstallments);

  return (
    <div className="min-h-screen bg-brand-pink-light/60 text-brand-black dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <ModalNavHeader
        pageToBack="/"
        isSharedButton={true}
        handleShared={handleShare}
        display={product.name}
        subtitle={primaryTag}
        buttons={{
          labelBack: t("general:actions.back"),
          labelShared: `${t("feed.actionShare")} ${product.name}`,
        }}
      />

      <article className="flex flex-col gap-4 pb-28">
        <section className="px-4 pt-2">
          <div className="overflow-hidden rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2 shadow-[3px_3px_0px] shadow-brand-purple dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90">
            <PolaroidProductImage
              product={product}
              index={0}
              size="feed"
              discountPercentage={discountPercentage}
            />
          </div>
        </section>

        <section className="px-4">
          <Y2KPanel size="mobile">
            <Y2KPanelHeader
              size="mobile"
              left={
                <div className="flex min-w-0 items-center gap-1.5">
                  <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-brand-black" aria-hidden="true" />
                  <span className={`truncate ${Y2K_PANEL_TITLE_MOBILE_CLASS}`}>
                    {product.frameShape
                      ? t(`attributes.frameShape.${product.frameShape}`)
                      : primaryTag}
                  </span>
                </div>
              }
              right={<WishlistButtonY2K productId={product.id} size="mobile" />}
            />

            <div className="flex flex-col gap-4 px-3.5 pt-2 pb-4">
              {product.shortDescription && (
                <p className="rounded-md border border-dashed border-brand-pink/40 bg-brand-light-surface-0/70 px-3 py-2 font-family-poppins text-xs leading-relaxed font-semibold text-brand-black/70 italic dark:border-brand-pink/30 dark:bg-brand-dark-surface-0/60 dark:text-brand-white/75">
                  {product.shortDescription}
                </p>
              )}

              <div className="flex flex-col gap-1 border-b-2 border-dashed border-brand-pink/30 pb-3.5 dark:border-brand-pink/25">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <Y2KPrice
                    cents={product.price}
                    compareAtCents={product.compareAtPrice}
                    size="lg"
                    className="items-start!"
                  />
                  {product.compareAtPrice && (
                    <ProductBadgeY2K variant="sale" size="mobile">
                      -{discountPercentage(product.price, product.compareAtPrice)}%
                    </ProductBadgeY2K>
                  )}
                </div>
                {installment && (
                  <div className="mt-1 flex items-center gap-1">
                    <CreditCardIcon
                      className="h-3.5 w-3.5 text-brand-pink dark:text-brand-pink-light"
                      aria-hidden="true"
                    />
                    <span className="font-poppins text-xs font-semibold text-brand-dark-surface-2 dark:text-brand-white/85">
                      {installment}
                    </span>
                  </div>
                )}
              </div>

              <ProductColorSelect
                product={product}
                selectedColor={selectedColor}
                onColorChange={setSelectedColor}
              />
            </div>
          </Y2KPanel>
        </section>

        <section className="px-4">
          <ProductDelivery size="mobile" />
        </section>

        <ProductDescription product={product} reviews={reviews} />
      </article>

      <footer className="fixed inset-x-0 bottom-0 z-50 h-18 rounded-t-md border-t-3 border-brand-black/80 bg-brand-light-surface-2 px-3 py-2.5 shadow-[0_-4px_0px] shadow-brand-purple/25 dark:border-brand-pink/80 dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/25">
        <ProductActionsMobile
          product={product}
          selectedColorIndex={selectedColor}
        />
      </footer>
    </div>
  );
}
