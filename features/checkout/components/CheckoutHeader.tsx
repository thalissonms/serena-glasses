"use client";
/**
 * Component: CheckoutHeader — cabeçalho desktop do carrinho e checkout com PageTitle Y2K.
 *
 * Renderiza trilha Breadcrumb opcional ou eyebrow com ícone acima do título principal
 * estilizado via PageTitle para consistência visual com a listagem de produtos.
 *
 * Usado em: CartPageContent e CheckoutContentPage.
 */
import { useTranslation } from "react-i18next";
import PageTitle from "@shared/components/ui/PageTitle";
import Breadcrumb from "@shared/navigation/components/Breadcrumb";
import type { LucideIcon } from "lucide-react";
import type { BreadcrumbProps } from "@shared/navigation/types/breadcrumb.types";

const CheckoutHeader = ({
  itemsAmount,
  finishingOrder = false,
  breadcrumb = { isActive: false, items: [] },
  icon,
}: {
  itemsAmount?: number;
  finishingOrder?: boolean;
  breadcrumb?: BreadcrumbProps;
  icon?: LucideIcon;
}) => {
  const { t } = useTranslation("checkout");
  const Icon = icon || null;

  function headingText() {
    if (itemsAmount && itemsAmount > 0) {
      return `${itemsAmount} ${t("header.item", { count: itemsAmount })}`;
    }
    return finishingOrder ? t("header.finishing") : t("header.empty");
  }

  return (
    <div className="mx-auto mb-10 max-w-7xl">
      {breadcrumb?.isActive ? (
        <Breadcrumb items={breadcrumb.items} />
      ) : (
        <div className="mb-2 inline-flex items-center gap-2 rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2/90 px-3 py-1.5 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/60 dark:bg-brand-dark-surface-1/90 dark:shadow-brand-pink/40">
          {Icon && (
            <Icon
              size={15}
              strokeWidth={2.5}
              className="text-brand-pink dark:text-brand-pink-light"
              aria-hidden="true"
            />
          )}
          <p className="font-poppins text-xs font-bold tracking-[0.25em] text-brand-black/80 uppercase dark:text-brand-white/85">
            {t("header.myCart")}
          </p>
        </div>
      )}
      <PageTitle title={headingText()} />
    </div>
  );
};

export default CheckoutHeader;
