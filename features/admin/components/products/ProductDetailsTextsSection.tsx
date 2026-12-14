/**
 * Component: ProductDetailsTextsSection — flags de vitrine e campos de descrição do produto.
 */
"use client";

import { clsx } from "clsx";
import { Save } from "lucide-react";
import {
  type Control,
  Controller,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { Button } from "@features/admin/components/primitives/Button";
import SectionDivider from "@features/admin/components/primitives/SectionDivider";
import Textarea from "@features/admin/components/primitives/inputs/Textarea";
import { FLAG_LABELS } from "@features/admin/consts/flagsLabels.const";
import type { ProductDetailsFormData } from "@features/admin/types/product/productDetailsFormData.types";

interface Props {
  register: UseFormRegister<ProductDetailsFormData>;
  control: Control<ProductDetailsFormData>;
  errors: FieldErrors<ProductDetailsFormData>;
  isPending: boolean;
}

export function ProductDetailsTextsSection({ register, control, errors, isPending }: Props) {
  return (
    <>
      <div>
        <SectionDivider label="Flags" />
        <div className="flex gap-2 flex-wrap mt-3">
          {FLAG_LABELS.map(({ key, label, color }) => (
            <Controller
              key={key}
              name={key}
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

      <div>
        <SectionDivider label="Textos" />
        <div className="space-y-4 mt-3">
          <Textarea
            label="Descrição Curta"
            rows={3}
            placeholder="Uma frase que resume o produto..."
            {...register("short_description")}
            error={errors.short_description?.message}
          />
          <Textarea
            label="Descrição Completa"
            rows={7}
            placeholder="Descreva o produto em detalhes..."
            {...register("description")}
            error={errors.description?.message}
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="primary" size="md" loading={isPending}>
          <Save size={15} />
          Salvar Detalhes
        </Button>
      </div>
    </>
  );
}
