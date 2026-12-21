/**
 * Component: SubcategoryCreateForm — formulário inline de criação de subcategoria.
 */
"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import {
  subcategoryCreateFormSchema,
  type SubcategoryCreateFormData,
} from "@features/admin/schemas/category.schema";
import { toSlug } from "@features/admin/utils/stringToSlug";
import type { SubcategoryRow } from "@features/categories/types/category.types";

interface Props {
  categoryId: string;
  nextOrder: number;
  onCreated: (sub: SubcategoryRow) => void;
  onCancel: () => void;
}

export function SubcategoryCreateForm({ categoryId, nextOrder, onCreated, onCancel }: Props) {
  const router = useRouter();
  const slugTouched = useRef(false);

  const { register, handleSubmit, watch, setValue, setError, reset, control, formState: { errors, isSubmitting } } =
    useForm<SubcategoryCreateFormData>({
      resolver: zodResolver(subcategoryCreateFormSchema),
      defaultValues: { slug: "", name_pt: "", name_en: "", name_es: "" },
    });

  const subNameValue = watch("name_pt");
  useEffect(() => {
    if (!slugTouched.current) setValue("slug", toSlug(subNameValue ?? ""), { shouldValidate: false });
  }, [subNameValue, setValue]);

  async function onAddSub(data: SubcategoryCreateFormData) {
    const res = await fetch(`/api/admin/categories/${categoryId}/subcategories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: data.slug,
        name_pt: data.name_pt,
        ...(data.name_en ? { name_en: data.name_en } : {}),
        ...(data.name_es ? { name_es: data.name_es } : {}),
      }),
    });
    if (res.status === 409) {
      setError("slug", { message: "Slug já em uso nesta categoria" });
      return;
    }
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      toast.error(err.error ?? "Erro ao criar subcategoria");
      return;
    }
    const { id } = (await res.json()) as { id: string };
    const now = new Date().toISOString();
    onCreated({
      id,
      category_id: categoryId,
      slug: data.slug,
      name_pt: data.name_pt,
      name_en: data.name_en || null,
      name_es: data.name_es || null,
      display_order: nextOrder,
      active: true,
      created_at: now,
      updated_at: now,
    });
    reset({ slug: "", name_pt: "", name_en: "", name_es: "" });
    slugTouched.current = false;
    toast.success("Subcategoria adicionada");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onAddSub)} noValidate className="border border-brand-pink/20 bg-[#050505] p-4 space-y-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-pink/60">{"// Nova Subcategoria"}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Nome PT *" placeholder="Ex: Quadrado" {...register("name_pt")} error={errors.name_pt?.message} />
        <Controller
          name="slug"
          control={control}
          render={({ field }) => (
            <Input
              label="Slug *"
              placeholder="quadrado"
              {...field}
              onChange={(e) => {
                slugTouched.current = true;
                field.onChange(e);
              }}
              error={errors.slug?.message}
              hint="Auto-gerado"
            />
          )}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Nome EN" placeholder="Square" {...register("name_en")} />
        <Input label="Nome ES" placeholder="Cuadrado" {...register("name_es")} />
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}><Plus size={14} /> Adicionar</Button>
        <button
          type="button"
          onClick={() => {
            reset();
            slugTouched.current = false;
            onCancel();
          }}
          className="font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-white/40"
        >
          {"// Cancelar"}
        </button>
      </div>
    </form>
  );
}
