/**
 * Component: HomeSectionFormFields — campos dinâmicos de destino e ações do formulário de seções da home.
 */
"use client";

import { clsx } from "clsx";
import { Plus } from "lucide-react";
import { type Control, Controller } from "react-hook-form";
import { ManualProductsModal } from "@features/admin/components/homeSections/ManualProductsModal";
import { Select } from "@features/admin/components/primitives/Select";
import type { HomeSection, HomeSectionCreateInput } from "@features/admin/types/homeSection/homeSection.types";

interface OptionItem {
  value: string;
  label: string;
}

interface Props {
  control: Control<HomeSectionCreateInput>;
  typeValue: HomeSectionCreateInput["type"];
  subcategoryOptions: OptionItem[];
  categoryOptions: OptionItem[];
  showModal: boolean;
  isPending: boolean;
  initialData?: HomeSection;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onCancel: () => void;
}

export function HomeSectionFormFields({
  control,
  typeValue,
  subcategoryOptions,
  categoryOptions,
  showModal,
  isPending,
  initialData,
  onOpenModal,
  onCloseModal,
  onCancel,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {typeValue === "subcategory" && (
          <Controller
            name="subcategory_id"
            control={control}
            render={({ field }) => (
              <Select
                label="SUBCATEGORIA *"
                options={subcategoryOptions}
                value={field.value ?? ""}
                onValueChange={(v) => field.onChange(v || null)}
              />
            )}
          />
        )}
        {typeValue === "category" && (
          <Controller
            name="category_id"
            control={control}
            render={({ field }) => (
              <Select
                label="CATEGORIA *"
                options={categoryOptions}
                value={field.value ?? ""}
                onValueChange={(v) => field.onChange(v || null)}
              />
            )}
          />
        )}
        {typeValue === "manual" && (
          <Controller
            name="product_ids"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col justify-center gap-2">
                <span className="font-mono text-[12px] font-bold tracking-wider text-white uppercase">
                  PRODUTOS SELECIONADOS
                </span>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 border border-brand-pink/20 bg-[#000000] px-4 py-2.5 shadow-[inset_0_0_10px_rgba(255,0,182,0.05)]">
                  <span className="font-mono text-[14px] font-semibold text-brand-pink">
                    {field.value?.length || 0} ITENS
                  </span>
                  <button
                    type="button"
                    onClick={onOpenModal}
                    className="border border-brand-pink/30 px-3 py-1 font-mono text-[11px] tracking-widest text-brand-pink uppercase transition-colors hover:bg-brand-pink/10"
                  >
                    [ GERENCIAR ]
                  </button>
                </div>
                <ManualProductsModal
                  open={showModal}
                  onClose={onCloseModal}
                  selectedIds={field.value || []}
                  onConfirm={(ids) => field.onChange(ids)}
                />
              </div>
            )}
          />
        )}
      </div>

      <div className="flex gap-4">
        <Controller
          name="is_special_component"
          control={control}
          render={({ field }) => (
            <button
              type="button"
              onClick={() => field.onChange(!field.value)}
              className={clsx(
                "flex items-center gap-3 border px-4 py-3 transition-all duration-150 font-mono text-[12px] tracking-widest uppercase",
                field.value
                  ? "border-brand-pink/50 bg-brand-pink/10 text-brand-pink shadow-[inset_0_0_15px_rgba(255,0,182,0.15)]"
                  : "border-white/10 bg-[#0a0a0a] text-white/40 hover:border-white/30 hover:text-white/60",
              )}
            >
              <div
                className={clsx(
                  "h-2 w-2 border",
                  field.value ? "bg-brand-pink border-brand-pink" : "bg-white/20 border-white/20",
                )}
              />
              Componente Especial
            </button>
          )}
        />
      </div>

      <div className="flex items-center gap-4 border-t border-brand-pink/10 pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="group relative flex items-center gap-2 overflow-hidden border border-brand-pink bg-brand-pink/10 px-6 py-2.5 font-mono text-[13px] tracking-widest text-brand-pink uppercase transition-all hover:bg-brand-pink/20"
        >
          <div className="absolute top-0 left-0 h-full w-[2px] bg-brand-pink" />
          {isPending ? (
            <span className="animate-pulse">PROCESSANDO...</span>
          ) : (
            <>
              <Plus size={15} className="transition-transform group-hover:rotate-90" />
              [ {initialData ? "SALVAR DIRETRIZ" : "INICIALIZAR SEÇÃO"} ]
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="font-mono text-[12px] tracking-widest text-white/30 uppercase transition-colors hover:text-brand-pink"
        >
          [ ABORTAR ]
        </button>
      </div>
    </>
  );
}
