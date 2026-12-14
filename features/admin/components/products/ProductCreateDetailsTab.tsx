/**
 * Component: ProductCreateDetailsTab — aba de dados principais, atributos físicos e flags na criação.
 */
"use client";

import type { MutableRefObject } from "react";
import { clsx } from "clsx";
import { Sparkles } from "lucide-react";
import {
  type Control,
  Controller,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";
import { FLAG_LABELS } from "@features/admin/consts/flagsLabels.const";
import { INSTALLMENTS_OPTIONS } from "@features/admin/consts/installmentsOptions.const";
import {
  FRAME_MATERIAL_OPTIONS,
  FRAME_SHAPE_OPTIONS,
  LENS_TYPE_OPTIONS,
} from "@features/admin/consts/productSpecs.const";
import type { ProductCreateFormData } from "@features/admin/types/product/productCreateFormData.types";

interface Props {
  active: boolean;
  register: UseFormRegister<ProductCreateFormData>;
  control: Control<ProductCreateFormData>;
  errors: FieldErrors<ProductCreateFormData>;
  categoryOptions: { value: string; label: string }[];
  slugTouched: MutableRefObject<boolean>;
}

export function ProductCreateDetailsTab({
  active,
  register,
  control,
  errors,
  categoryOptions,
  slugTouched,
}: Props) {
  return (
    <div className={clsx(!active && "hidden")}>
      <div className="flex items-center gap-2 mb-6 p-3 border border-brand-pink/15 bg-brand-pink/5">
        <Sparkles size={14} className="text-brand-pink shrink-0" />
        <p className="font-mono text-[11px] uppercase tracking-widest text-brand-pink/60">
          {"// "}O código SKU será gerado automaticamente após salvar — formato: CAT-0001
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Input label="Nome *" placeholder="Ex: Óculos de Sol Vintage" {...register("name")} error={errors.name?.message} />
        <Controller
          name="slug"
          control={control}
          render={({ field }) => (
            <Input
              label="Slug *"
              placeholder="ex: oculos-sol-vintage"
              {...field}
              onChange={(e) => {
                slugTouched.current = true;
                field.onChange(e);
              }}
              error={errors.slug?.message}
              hint="Auto-gerado a partir do nome"
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <Input label="Preço (R$) *" placeholder="0,00" inputMode="decimal" {...register("price")} error={errors.price?.message} />
        <Input label="Preço Original (R$)" placeholder="0,00" inputMode="decimal" {...register("compare_at_price")} error={errors.compare_at_price?.message} hint="Preço riscado (opcional)" />
        <Input label="Peso (g) *" placeholder="150" inputMode="numeric" {...register("weight")} error={errors.weight?.message} hint="Peso em gramas" />
        <Controller
          name="max_installments"
          control={control}
          render={({ field }) => (
            <Select label="Max. Parcelas" options={INSTALLMENTS_OPTIONS} value={field.value ?? "1"} onValueChange={field.onChange} />
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Controller
          name="category_id"
          control={control}
          render={({ field }) => (
            <Select
              label="Categoria"
              options={categoryOptions}
              value={field.value ?? ""}
              onValueChange={(v) => field.onChange(v === "" ? "" : v)}
              error={errors.category_id?.message}
            />
          )}
        />
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px flex-1 bg-white/5" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20">{"// "}Atributos Físicos</span>
          <div className="h-px flex-1 bg-white/5" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Controller
            name="frame_shape"
            control={control}
            render={({ field }) => (
              <Select label="Forma da Armação" options={FRAME_SHAPE_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v === "" ? "" : v)} />
            )}
          />
          <Controller
            name="frame_material"
            control={control}
            render={({ field }) => (
              <Select label="Material" options={FRAME_MATERIAL_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v === "" ? "" : v)} />
            )}
          />
          <Controller
            name="lens_type"
            control={control}
            render={({ field }) => (
              <Select label="Tipo de Lente" options={LENS_TYPE_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v === "" ? "" : v)} />
            )}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px flex-1 bg-white/5" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20">{"// "}Flags</span>
          <div className="h-px flex-1 bg-white/5" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FLAG_LABELS.map(({ key, label, color }) => (
            <Controller
              key={key}
              name={key as "featured" | "is_new" | "is_sale" | "is_outlet"}
              control={control}
              render={({ field }) => (
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={clsx(
                    "px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest border-2 transition-all duration-150",
                    !field.value && "border-white/10 text-white/25 hover:border-white/25 bg-transparent",
                  )}
                  style={
                    field.value
                      ? { color, borderColor: `${color}60`, backgroundColor: `${color}12`, boxShadow: `0 0 10px ${color}25` }
                      : undefined
                  }
                >
                  {label}
                </button>
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
