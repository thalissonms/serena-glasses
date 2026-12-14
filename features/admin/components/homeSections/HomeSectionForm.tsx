/**
 * Component: HomeSectionForm — formulário de criação e edição de seções da home.
 */
"use client";

import { useState } from "react";
import { Controller, type FieldErrors, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { HomeSectionFormFields } from "@features/admin/components/homeSections/HomeSectionFormFields";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";
import { TYPE_OPTIONS } from "@features/admin/consts/homeSection.const";
import { useHomeSectionForm } from "@features/admin/hooks/homeSection/useHomeSectionForm";
import {
  useCreateHomeSection,
  useUpdateHomeSection,
} from "@features/admin/hooks/homeSection/useHomeSectionMutations";
import type { HomeSection, HomeSectionCreateInput } from "@features/admin/types/homeSection/homeSection.types";
import { isApiError } from "@features/admin/utils/isApiError";
import type { CategoryWithSubs } from "@features/categories/types/category.types";

interface Props {
  categories: CategoryWithSubs[];
  onCancel: () => void;
  initialData?: HomeSection;
}

export function HomeSectionForm({ categories, onCancel, initialData }: Props) {
  const [showModal, setShowModal] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useHomeSectionForm(initialData);

  const createMutation = useCreateHomeSection();
  const updateMutation = useUpdateHomeSection(initialData?.id ?? "");
  const typeValue = watch("type");

  const subcategoryOptions = [
    { value: "", label: "Selecione uma subcategoria..." },
    ...categories.flatMap((c) =>
      c.subcategories.map((s) => ({ value: s.id, label: `${c.name_pt} > ${s.name_pt}` })),
    ),
  ];

  const categoryOptions = [
    { value: "", label: "Selecione uma categoria..." },
    ...categories.map((c) => ({ value: c.id, label: c.name_pt })),
  ];

  const onSubmit: SubmitHandler<HomeSectionCreateInput> = async (data) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync(data);
        toast.success("Seção atualizada!");
      } else {
        await createMutation.mutateAsync(data);
        toast.success("Seção criada!");
      }
      onCancel();
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Erro inesperado ao salvar seção.");
    }
  };

  const onError = (errs: FieldErrors<HomeSectionCreateInput>) => {
    console.error("Form validation failed:", errs);
    toast.error("Erro de validação. Verifique os campos obrigatórios.");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onError)}
      noValidate
      className="relative space-y-6 border border-brand-pink/30 bg-brand-pink/5 p-6 shadow-[inset_0_0_20px_rgba(255,0,182,0.05)]"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 border-b border-brand-pink/20 pb-3">
        <p className="font-mono text-[12px] tracking-[0.3em] text-brand-pink uppercase">
          {initialData ? "// EDIÇÃO DE SISTEMA" : "// NOVA DIRETRIZ"}
        </p>
        <span className="font-mono text-[10px] tracking-widest text-brand-pink/40">
          {initialData?.id ? initialData.id.split("-")[0] : "NEW_ENTRY"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="TÍTULO PT *"
          placeholder="Ex: Ofertas de Verão"
          {...register("title_pt")}
          error={errors.title_pt?.message}
        />
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <Select
              label="TIPO DE SEÇÃO *"
              options={TYPE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
      </div>

      <HomeSectionFormFields
        control={control}
        typeValue={typeValue}
        subcategoryOptions={subcategoryOptions}
        categoryOptions={categoryOptions}
        showModal={showModal}
        isPending={createMutation.isPending || updateMutation.isPending}
        initialData={initialData}
        onOpenModal={() => setShowModal(true)}
        onCloseModal={() => setShowModal(false)}
        onCancel={onCancel}
      />
    </form>
  );
}
