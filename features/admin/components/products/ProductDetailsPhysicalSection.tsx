/**
 * Component: ProductDetailsPhysicalSection — categoria, subcategorias, dimensões e atributos físicos.
 */
"use client";

import { clsx } from "clsx";
import { ToggleLeft, ToggleRight } from "lucide-react";
import { type Control, Controller, type UseFormRegister } from "react-hook-form";
import { Input } from "@features/admin/components/primitives/Input";
import SectionDivider from "@features/admin/components/primitives/SectionDivider";
import { Select } from "@features/admin/components/primitives/Select";
import {
  FRAME_MATERIAL_OPTIONS,
  FRAME_SHAPE_OPTIONS,
  LENS_TYPE_OPTIONS,
} from "@features/admin/consts/productSpecs.const";
import type { ProductDetailsFormData } from "@features/admin/types/product/productDetailsFormData.types";
import type { SubcategoryRow } from "@features/categories/types/category.types";

interface Props {
  register: UseFormRegister<ProductDetailsFormData>;
  control: Control<ProductDetailsFormData>;
  categoryOptions: { value: string; label: string }[];
  selectedCategoryId: string;
  subcategories: SubcategoryRow[];
}

export function ProductDetailsPhysicalSection({
  register,
  control,
  categoryOptions,
  selectedCategoryId,
  subcategories,
}: Props) {
  const filteredSubs = subcategories.filter((s) => s.category_id === selectedCategoryId);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Controller
            name="category_id"
            control={control}
            render={({ field }) => (
              <Select label="Categoria" options={categoryOptions} value={field.value ?? ""} onValueChange={(v) => field.onChange(v)} />
            )}
          />
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 select-none">{"// "}Subcategoria(s)</span>
            <Controller
              key={selectedCategoryId || "no-category"}
              name="subcategory_ids"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {filteredSubs.map((sub) => {
                    const values = field.value ?? [];
                    const active = values.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => field.onChange(active ? values.filter((id) => id !== sub.id) : [...values, sub.id])}
                        className={clsx(
                          "px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest border-2 transition-all duration-150 cursor-pointer",
                          active
                            ? "border-brand-pink/40 text-brand-pink bg-brand-pink/8 shadow-[0_0_10px_rgba(255,0,182,0.2)]"
                            : "border-white/10 text-white/25 hover:border-white/25 bg-transparent",
                        )}
                      >
                        {sub.name_pt}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>
        </div>
        <Input label="Dimensões" placeholder="Ex: 145-20-140" {...register("dimensions")} hint="Formato livre" />
      </div>

      <div>
        <SectionDivider label="Atributos Físicos" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
          <Controller
            name="frame_shape"
            control={control}
            render={({ field }) => (
              <Select label="Forma da Armação" options={FRAME_SHAPE_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v)} />
            )}
          />
          <Controller
            name="frame_material"
            control={control}
            render={({ field }) => (
              <Select label="Material" options={FRAME_MATERIAL_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v)} />
            )}
          />
          <Controller
            name="lens_type"
            control={control}
            render={({ field }) => (
              <Select label="Tipo de Lente" options={LENS_TYPE_OPTIONS} value={field.value ?? ""} onValueChange={(v) => field.onChange(v)} />
            )}
          />
        </div>
        <div className="mt-4">
          <Controller
            name="uv_protection"
            control={control}
            render={({ field }) => (
              <button
                type="button"
                onClick={() => field.onChange(!field.value)}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2.5 border-2 transition-all duration-150 font-mono text-[11px] uppercase tracking-widest",
                  field.value
                    ? "border-brand-pink/40 text-brand-pink bg-brand-pink/8 shadow-[0_0_10px_rgba(255,0,182,0.2)]"
                    : "border-white/10 text-white/30 hover:border-white/20",
                )}
              >
                {field.value ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                Proteção UV
              </button>
            )}
          />
        </div>
      </div>
    </>
  );
}
