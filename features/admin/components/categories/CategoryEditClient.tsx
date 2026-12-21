/**
 * Component: CategoryEditClient — formulário de edição de categoria com traduções i18n e subcategorias.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { ArrowLeft, Lock, Save, ToggleLeft, ToggleRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { IconPickerModal } from "@features/admin/components/categories/IconPickerModal";
import { SubcategoriesSection } from "@features/admin/components/categories/SubcategoriesSection";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import SectionDivider from "@features/admin/components/primitives/SectionDivider";
import { Select } from "@features/admin/components/primitives/Select";
import { ALLOWED_CATEGORY_ICONS } from "@features/admin/consts/categoryIcons.const";
import {
  categoryEditFormSchema,
  type CategoryEditFormData,
} from "@features/admin/schemas/category.schema";
import type { CategoryWithSubs } from "@features/categories/types/category.types";
import { DynamicLucideIcon } from "@shared/components/DynamicLucideIcon";

export default function CategoryEditClient({ category }: { category: CategoryWithSubs }) {
  const router = useRouter();
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  const { register, handleSubmit, watch, setValue, control, formState: { errors, isSubmitting } } =
    useForm<CategoryEditFormData>({
      resolver: zodResolver(categoryEditFormSchema),
      defaultValues: {
        name_pt: category.name_pt,
        name_en: category.name_en ?? "",
        name_es: category.name_es ?? "",
        icon_name: category.icon_name as (typeof ALLOWED_CATEGORY_ICONS)[number],
        kind: category.kind,
        href_override: category.href_override ?? "",
        active: category.active,
      },
    });

  const iconValue = watch("icon_name");

  async function onSubmit(data: CategoryEditFormData) {
    const res = await fetch(`/api/admin/categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name_pt: data.name_pt,
        name_en: data.name_en || null,
        name_es: data.name_es || null,
        icon_name: data.icon_name,
        kind: data.kind,
        href_override: data.href_override || null,
        active: data.active,
      }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      toast.error(err.error ?? "Erro ao salvar categoria");
      return;
    }
    toast.success("Categoria atualizada");
    router.refresh();
  }

  return (
    <div className="max-w-3xl mx-auto">
      <IconPickerModal
        open={iconPickerOpen}
        onClose={() => setIconPickerOpen(false)}
        value={iconValue}
        onChange={(v) => setValue("icon_name", v as (typeof ALLOWED_CATEGORY_ICONS)[number])}
      />

      <div className="flex items-start justify-between mb-8">
        <div className="flex flex-col gap-1.5">
          <Link
            href="/admin/categories"
            className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-brand-pink/60 w-fit"
          >
            <ArrowLeft size={13} /> Categorias
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-brand-pink/60 shrink-0">
              <DynamicLucideIcon name={iconValue} size={22} />
            </div>
            <h1 className="font-poppins font-black text-2xl text-white tracking-wide">{category.name_pt}</h1>
          </div>
          <div className="flex items-center gap-2 ml-0.5">
            <Lock size={12} className="text-white/15" />
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/25">{`// ${category.slug}`}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="bg-[#0a0a0a] border border-white/5 p-6 space-y-6">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
              {"// Slug "} <span className="text-white/18 normal-case tracking-normal">(bloqueado após criação)</span>
            </label>
            <div className="flex items-center gap-2 bg-[#050505] border-2 border-white/5 px-3 py-2.5">
              <Lock size={13} className="text-white/20 shrink-0" />
              <span className="font-mono text-[14px] text-white/30">{category.slug}</span>
            </div>
          </div>

          <SectionDivider label="Nomes — i18n" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Nome PT *" placeholder="Óculos de Sol" {...register("name_pt")} error={errors.name_pt?.message} />
            <Input label="Nome EN" placeholder="Sunglasses" {...register("name_en")} />
            <Input label="Nome ES" placeholder="Gafas de Sol" {...register("name_es")} />
          </div>

          <SectionDivider label="Configurações" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{"// Ícone *"}</label>
              <button
                type="button"
                onClick={() => setIconPickerOpen(true)}
                className="flex items-center gap-3 px-3 py-2.5 bg-[#0a0a0a] border-2 border-brand-pink/20 hover:border-brand-pink/50 text-left"
              >
                <DynamicLucideIcon name={iconValue} size={18} className="text-brand-pink/70 shrink-0" />
                <span className="font-mono text-[13px] text-white/60 flex-1">{iconValue}</span>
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
                    { value: "category", label: "Category — item de navegação" },
                    { value: "flag", label: "Flag — filtro especial" },
                  ]}
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Link Override" placeholder="/sale ou /new-in" hint="Vazio = padrão /products?category=slug" {...register("href_override")} />
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{"// Status"}</label>
              <Controller
                name="active"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    onClick={() => field.onChange(!field.value)}
                    className={clsx(
                      "flex items-center gap-2.5 px-4 py-2.5 border-2 font-mono text-[11px] uppercase tracking-widest",
                      field.value ? "border-brand-pink/40 text-brand-pink bg-brand-pink/8" : "border-white/10 text-white/30",
                    )}
                  >
                    {field.value ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                    {field.value ? "Ativa" : "Inativa"}
                  </button>
                )}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="md" loading={isSubmitting}>
            <Save size={15} /> Salvar Categoria
          </Button>
        </div>
      </form>

      <div className="mt-10 space-y-4">
        <SectionDivider label="Subcategorias" />
        <SubcategoriesSection categoryId={category.id} initialSubs={category.subcategories} />
      </div>
    </div>
  );
}
