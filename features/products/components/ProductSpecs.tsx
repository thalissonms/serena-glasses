"use client";
/**
 * Component: ProductSpecs — tabela de especificações técnicas da armação e lente no tema Y2K.
 *
 * Renderiza pares ícone + rótulo localizado + valor em linhas alternadas dentro de Y2KPanel.
 *
 * Usado em: ProductDescription.
 */
import clsx from "clsx";
import type { ParseKeys } from "i18next";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

export interface SpecItem {
  icon: LucideIcon;
  labelKey: ParseKeys<"products">;
  value: string;
}

interface ProductSpecsProps {
  specs: SpecItem[];
}

export default function ProductSpecs({ specs }: ProductSpecsProps) {
  const { t } = useTranslation("products");

  return (
    <Y2KPanel>
      <Y2KPanelHeader
        left={
          <h3 className={Y2K_PANEL_TITLE_CLASS}>
            {t("description.specs.title")}
          </h3>
        }
      />

      <div className="overflow-hidden rounded-b-md divide-y divide-brand-black/15 dark:divide-brand-pink/20">
        {specs.map((spec, i) => {
          const Icon = spec.icon;
          return (
            <div
              key={spec.labelKey}
              className={clsx(
                "flex items-center gap-3 px-4 py-3.5 md:gap-5 md:px-6",
                i % 2 === 0
                  ? "bg-brand-light-surface-0/70 dark:bg-brand-dark-surface-1"
                  : "bg-brand-light-surface-2 dark:bg-brand-dark-surface-2/60",
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/75 bg-brand-pink shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink-light dark:shadow-brand-pink/40">
                <Icon size={15} className="text-brand-white" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="w-30 shrink-0 pr-2 font-mono text-xs font-black tracking-wider text-brand-black/60 uppercase md:w-44 dark:text-brand-pink-light">
                {t(spec.labelKey)}
              </span>
              <span className="font-poppins text-sm font-bold text-brand-black dark:text-brand-white">
                {spec.value}
              </span>
            </div>
          );
        })}
      </div>
    </Y2KPanel>
  );
}
