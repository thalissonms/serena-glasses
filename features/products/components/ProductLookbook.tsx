"use client";
/**
 * Component: ProductLookbook — grade visual de inspirações de look no tema Y2K.
 *
 * Exibe cartões 3:4 em Tailwind v4 com gradientes alternados da marca dentro de Y2KPanel.
 *
 * Usado em: ProductDescription.
 */
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

export interface LookbookItem {
  id: number;
  label: string;
}

interface ProductLookbookProps {
  items: LookbookItem[];
}

export default function ProductLookbook({ items }: ProductLookbookProps) {
  const { t } = useTranslation("products");

  return (
    <Y2KPanel>
      <Y2KPanelHeader
        left={
          <h3 className={Y2K_PANEL_TITLE_CLASS}>
            {t("description.lookbook.title")}
          </h3>
        }
      />

      <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-4 md:p-5">
        {items.map((item, i) => {
          const isEven = i % 2 === 0;
          return (
            <div
              key={item.id}
              className="group relative aspect-3/4 overflow-hidden rounded-lg border-3 border-brand-black/75 shadow-[4px_4px_0px] shadow-brand-purple dark:shadow-brand-pink/80"
            >
              <div
                className={clsx(
                  "absolute inset-0 flex items-end justify-start p-2.5 sm:p-3",
                  isEven
                    ? "bg-linear-to-br from-brand-pink-light to-brand-pink/35 dark:from-brand-dark-surface-2 dark:to-brand-purple/60"
                    : "bg-linear-to-br from-brand-purple/80 to-brand-pink dark:from-brand-black dark:to-brand-pink",
                )}
              >
                <svg
                  className={clsx(
                    "pointer-events-none absolute top-1/2 left-1/2 w-24 -translate-x-1/2 -translate-y-1/2 opacity-15",
                    isEven ? "fill-brand-pink dark:fill-brand-pink-light" : "fill-brand-white",
                  )}
                  viewBox="0 0 460 460"
                  aria-hidden="true"
                >
                  <path d="M443.293,151.905c-21.556-2.48-41.537-3.737-59.347-3.737c-74.245,0-98.029,21.416-110.809,32.923l-2.052,1.833c-9.394,8.263-25.03,9.521-33.534,9.536l-7.2,0.008l-7.197-0.008c-8.496-0.014-24.131-1.272-33.522-9.536l-2.048-1.833c-12.78-11.507-36.576-32.923-110.817-32.923c-17.819,0-37.784,1.256-59.348,3.737c-10.093,1.162-18.047,10.496-17.38,20.377c1.713,25.235,10.652,87.354,56.609,119.093c20.065,13.854,42.731,21.176,65.551,21.176c46.907,0,81.904-30.36,89.163-77.332c0.104-0.629,2.733-15.362,18.089-15.362l1.026,0.014l0.793-0.014c15.356,0,17.977,14.733,18.085,15.339c7.262,46.995,42.258,77.355,89.161,77.355c22.822,0,45.484-7.322,65.554-21.176c45.953-31.755,54.894-93.857,56.608-119.093C461.351,162.401,453.392,153.06,443.293,151.905z" />
                </svg>

                <span
                  className={clsx(
                    "relative z-10 rounded-md border-2 border-brand-black px-2 py-1 font-mono text-[10px] font-black tracking-wide whitespace-nowrap uppercase sm:px-2.5 sm:text-[11px] sm:tracking-wider",
                    isEven
                      ? "bg-brand-pink text-brand-white"
                      : "bg-brand-white text-brand-black",
                  )}
                >
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Y2KPanel>
  );
}
