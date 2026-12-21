/**
 * Component: VariantCreateForm — formulário inline de criação de variante de cor do produto.
 */
"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { Plus, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import { useAddVariant } from "@features/admin/hooks/product/useProductVariant";
import { variantAddSchema } from "@features/admin/schemas/product/form/productVariantAddForm.schema";
import type { VariantWithStockInterface } from "@features/admin/types/product/productVariant.types";
import type { VariantAddData } from "@features/admin/types/product/productVariantAdd.types";
import { isApiError } from "@features/admin/utils/isApiError";

interface Props {
  productId: string;
  onCreated: (variant: VariantWithStockInterface) => void;
  onCancel: () => void;
}

export function VariantCreateForm({ productId, onCreated, onCancel }: Props) {
  const addMutation = useAddVariant(productId);
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } =
    useForm<VariantAddData>({
      resolver: zodResolver(variantAddSchema),
      defaultValues: { color_name: "", color_hex: "#000000", in_stock: true },
    });

  async function onAddVariant(data: VariantAddData) {
    try {
      const created = await addMutation.mutateAsync(data);
      onCreated({
        id: created.id,
        color_name: created.color_name,
        color_hex: created.color_hex,
        in_stock: created.in_stock,
        stock: { total: 0, reserved: 0, available: 0 },
      });
      reset({ color_name: "", color_hex: "#000000", in_stock: true });
      toast.success("Variante adicionada");
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Erro ao adicionar variante");
    }
  }

  return (
    <form onSubmit={handleSubmit(onAddVariant)} noValidate className="border border-brand-pink/20 bg-[#050505] p-4 space-y-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-pink/60">{"// "}Nova Variante</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <Input label="Nome da Cor *" placeholder="Ex: Azul Marinho" {...register("color_name")} error={errors.color_name?.message} />
        <div className="flex flex-col gap-1.5">
          <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{"// "}Hex da Cor *</label>
          <div className={clsx("flex items-center bg-[#0a0a0a] border-2 transition-all duration-150", errors.color_hex ? "border-red-500/60" : "border-brand-pink/20 focus-within:border-brand-pink")}>
            <Controller
              name="color_hex"
              control={control}
              render={({ field }) => (
                <>
                  <input type="color" value={field.value} onChange={(e) => field.onChange(e.target.value)} className="w-8 h-9 cursor-pointer bg-transparent border-0 outline-none p-0.5" />
                  <input type="text" value={field.value} onChange={(e) => field.onChange(e.target.value)} placeholder="#000000" className="flex-1 bg-transparent px-2 py-2.5 font-mono text-[14px] text-white outline-none placeholder:text-white/20" />
                </>
              )}
            />
          </div>
          {errors.color_hex && <p className="font-mono text-[11px] uppercase tracking-wider text-red-400">{"// "}{errors.color_hex.message}</p>}
        </div>
        <Controller
          name="in_stock"
          control={control}
          render={({ field }) => (
            <button
              type="button"
              onClick={() => field.onChange(!field.value)}
              className={clsx(
                "flex items-center gap-2 px-4 py-2.5 border-2 transition-all duration-150 font-mono text-[11px] uppercase tracking-widest h-10.5",
                field.value ? "border-brand-pink/40 text-brand-pink bg-brand-pink/8" : "border-white/10 text-white/30 hover:border-white/20",
              )}
            >
              {field.value ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
              Em estoque
            </button>
          )}
        />
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="sm" loading={isSubmitting || addMutation.isPending}>
          <Plus size={14} />Adicionar
        </Button>
        <button
          type="button"
          onClick={() => { reset(); onCancel(); }}
          className="font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-white/40 transition-colors"
        >
          {"// "}Cancelar
        </button>
      </div>
    </form>
  );
}
