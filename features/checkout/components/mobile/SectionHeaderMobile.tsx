"use client";
/**
 * Cabeçalho mobile de seção de endereço no checkout em etapas.
 */

import { useTranslation } from "react-i18next";

interface SectionHeaderProps {
  step: number;
  title: string;
}

export function SectionHeaderMobile({ title }: SectionHeaderProps) {
  const { t } = useTranslation("checkout");

  return (
    <div className="w-82 flex items-start gap-3 mb-5">
      <span className="flex flex-col">
        <h2 className="text-brand-black/80 font-family-poppins font-bold text-2xl tracking-wider">
          {title}
        </h2>
        <p className="text-sm text-fuchsia-950/60">{t("address.mobileSubtitle")}</p>
      </span>
    </div>
  );
}
