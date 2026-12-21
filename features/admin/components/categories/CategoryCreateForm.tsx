/**
 * Component: CategoryCreateForm — criação rápida inline de nova categoria no painel admin.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { IconPickerModal } from "@features/admin/components/categories/IconPickerModal";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";
import { ALLOWED_CATEGORY_ICONS } from "@features/admin/consts/categoryIcons.const";
import {
  categoryCreateFormSchema,
  type CategoryCreateFormData,
} from "@features/admin/schemas/category.schema";
import { toSlug } from "@features/admin/utils/stringToSlug";
import { DynamicLucideIcon } from "@shared/components/DynamicLucideIcon";

export function CategoryCreateForm({ onCancel }: { onCancel: () => void }) {
  const router = useRouter();
  const slugTouched = useRef(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CategoryCreateFormData>({
    resolver: zodResolver(categoryCreateFormSchema),
    defaultValues: {
      slug: "",
      name_pt: "",
      icon_name: "Glasses",
      kind: "category",
      href_override: "",
    },
  });

  const nameValue = watch("name_pt");
  const iconValue = watch("icon_name");

  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", toSlug(nameValue ?? ""), { shouldValidate: false });
    }
  }, [nameValue, setValue]);

  async function onSubmit(data: CategoryCreateFormData) {
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: data.slug,
        name_pt: data.name_pt,
        icon_name: data.icon_name,
        kind: data.kind,
        href_override: data.href_override || null,
      }),
    });
    if (res.status === 409) {
      setError("slug", { message: "Slug já em uso" });
      return;
    }
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      toast.error(err.error ?? "Erro ao criar categoria");
      return;
    }
    const { id } = (await res.json()) as { id: string };
    toast.success("Categoria criada");
    router.push(`/admin/categories/${id}`);
  }

  return (
    <>
      <IconPickerModal
        open={iconPickerOpen}
        onClose={() => setIconPickerOpen(false)}
        value={iconValue}
        onChange={(v) => setValue("icon_name", v as (typeof ALLOWED_CATEGORY_ICONS)[number])}
      />
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="border border-brand-pink/20 bg-[#050505] p-5 space-y-4"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-pink/60">
          {"// Nova Categoria"}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nome PT *"
            placeholder="Ex: Óculos de Sol"
            {...register("name_pt")}
            error={errors.name_pt?.message}
          />
          <Controller
            name="slug"
            control={control}
            render={({ field }) => (
              <Input
                label="Slug *"
                placeholder="oculos-de-sol"
                {...field}
                onChange={(e) => {
                  slugTouched.current = true;
                  field.onChange(e);
                }}
                error={errors.slug?.message}
                hint="Auto-gerado do nome"
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
              {"// Ícone *"}
            </label>
            <button
              type="button"
              onClick={() => setIconPickerOpen(true)}
              className="flex items-center gap-2.5 px-3 py-2.5 bg-[#0a0a0a] border-2 border-brand-pink/20 hover:border-brand-pink/50"
            >
              <DynamicLucideIcon name={iconValue} size={19} className="text-brand-pink/70 shrink-0" />
              <span className="font-mono text-[12px] text-white/50 flex-1 text-left">
                {`// ${iconValue}`}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-widest text-white/20">Trocar</span>
            </button>
          </div>

          <Controller
            name="kind"
            control={control}
            render={({ field }) => (
              <Select
                label="Tipo"
                options={[
                  { value: "category", label: "Category" },
                  { value: "flag", label: "Flag" },
                ]}
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />

          <Input label="Link Override" placeholder="/sale" {...register("href_override")} hint="Opcional" />
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
            <Plus size={14} /> Criar e Editar
          </Button>
          <button
            type="button"
            onClick={onCancel}
            className="font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-white/40"
          >
            {"// Cancelar"}
          </button>
        </div>
      </form>
    </>
  );
}
