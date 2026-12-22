"use client";
/**
 * Component: FilterChip — chip Y2K de filtro ativo na busca mobile com botão único de remoção.
 *
 * Evita aninhar <button> dentro de <button> mantendo container visual não-interativo e
 * alvo clicável apenas no botão de remoção.
 *
 * Usado em: SearchMobileParts.
 */
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { t } = useTranslation("search");
  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-brand-black/75 bg-brand-pink-light px-2.5 py-1 font-mono text-xs font-black text-brand-black uppercase shadow-[2px_2px_0px] shadow-brand-purple/60 dark:border-brand-pink dark:bg-brand-dark-surface-1 dark:text-brand-pink-light dark:shadow-brand-pink/60">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={t("removeFilter", { label })}
        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-sm transition-colors hover:bg-brand-pink hover:text-brand-white"
      >
        <X size={12} strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
