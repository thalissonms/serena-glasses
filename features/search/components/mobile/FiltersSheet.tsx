"use client";
/**
 * Component: FiltersSheet — gaveta mobile de filtros de busca no tema Y2K.
 *
 * Permite selecionar subcategoria, formato e cor com Pills e acionar limpeza ou aplicação
 * usando Y2KButton e ButtonIconY2K acima da NavBottom.
 *
 * Usado em: SearchMobileResults.
 */
import { useState } from "react";
import { m } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchFacets } from "@features/search/hooks/useSearch";
import type { SearchFilters } from "@features/search/types/search.types";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { PillY2K } from "@shared/components/ui/Pills";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_MOBILE_CLASS, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { pickLocale } from "@shared/utils/pickLocale";

export function FiltersSheet({
  filters,
  onApply,
  onClose,
}: {
  filters: SearchFilters;
  onApply: (f: SearchFilters) => void;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation("search");
  const { data: facets } = useSearchFacets();
  const [local, setLocal] = useState<SearchFilters>(filters);

  function toggle<K extends keyof SearchFilters>(key: K, value: string) {
    setLocal((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));
  }

  return (
    <m.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 36 }}
      className="fixed inset-x-0 bottom-(--nav-bottom-height) z-300 flex max-h-[80vh] flex-col rounded-t-lg border-t-4 border-brand-black/80 bg-brand-light-surface-2 dark:border-brand-pink/80 dark:bg-brand-dark-surface-1"
      role="dialog"
      aria-modal="true"
      aria-label={t("filters.title")}
    >
      <div className="flex justify-center pt-2.5 pb-1">
        <div className="h-1.5 w-10 rounded-full bg-brand-pink/40" />
      </div>

      <Y2KPanelHeader
        size="mobile"
        left={
          <h2 className={Y2K_PANEL_TITLE_MOBILE_CLASS}>
            {t("filters.title")} ✦
          </h2>
        }
        right={
          <ButtonIconY2K
            icon={X}
            variant="sm"
            onClick={onClose}
            label={t("filters.close")}
          />
        }
      />

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {facets?.subcategories && facets.subcategories.length > 0 && (
          <section>
            <p className="mb-2 font-mono text-xs font-black tracking-widest text-brand-black uppercase dark:text-brand-pink-light">
              {t("filters.subcategories")}
            </p>
            <div className="flex flex-wrap gap-2">
              {facets.subcategories
                .filter((sub, index, self) => self.findIndex((item) => item.slug === sub.slug) === index)
                .map((sub) => (
                  <PillY2K
                    key={sub.slug}
                    onClick={() => toggle("subcategory", sub.slug)}
                    active={local.subcategory === sub.slug}
                  >
                    {pickLocale(sub, i18n.language)}
                  </PillY2K>
                ))}
            </div>
          </section>
        )}

        {facets?.shapes && facets.shapes.length > 0 && (
          <section>
            <p className="mb-2 font-mono text-xs font-black tracking-widest text-brand-black uppercase dark:text-brand-pink-light">
              {t("filters.shapes")}
            </p>
            <div className="flex flex-wrap gap-2">
              {facets.shapes.map((shape) => (
                <PillY2K
                  key={shape.slug}
                  onClick={() => toggle("shape", shape.slug)}
                  active={local.shape === shape.slug}
                >
                  {shape.label_pt}
                </PillY2K>
              ))}
            </div>
          </section>
        )}

        {facets?.colors && facets.colors.length > 0 && (
          <section>
            <p className="mb-2 font-mono text-xs font-black tracking-widest text-brand-black uppercase dark:text-brand-pink-light">
              {t("filters.colors")}
            </p>
            <div className="flex flex-wrap gap-2">
              {facets.colors.map((color) => (
                <PillY2K
                  key={color.name}
                  onClick={() => toggle("color", color.name)}
                  active={local.color === color.name}
                >
                  <span
                    className={`block h-3 w-3 shrink-0 rounded-full border-2 transition-all ${
                      local.color === color.name
                        ? "border-brand-white shadow-[0_0_0_1px] shadow-brand-black"
                        : "border-brand-black/40 dark:border-brand-white/30"
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="font-poppins text-[11px] leading-tight whitespace-nowrap">
                    {color.name}
                  </span>
                </PillY2K>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="flex gap-3 border-t-2 border-brand-black/75 px-4 py-3.5 dark:border-brand-pink/60">
        <Y2KButton
          variant="ghost"
          size="default"
          className="flex-1"
          onClick={() => {
            setLocal({});
            onApply({});
            onClose();
          }}
        >
          {t("filters.clear")}
        </Y2KButton>
        <Y2KButton
          variant="primary"
          size="default"
          className="flex-2"
          onClick={() => {
            onApply(local);
            onClose();
          }}
        >
          {t("filters.apply")}
        </Y2KButton>
      </div>
    </m.div>
  );
}
