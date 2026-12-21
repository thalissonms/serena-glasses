/**
 * Component: ProductDetailsTab — aba de edição dos detalhes principais do produto no admin.
 */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { Controller } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@features/admin/components/primitives/Input";
import { Select } from "@features/admin/components/primitives/Select";
import { ProductDetailsPhysicalSection } from "@features/admin/components/products/ProductDetailsPhysicalSection";
import { ProductDetailsTextsSection } from "@features/admin/components/products/ProductDetailsTextsSection";
import { INSTALLMENTS_OPTIONS } from "@features/admin/consts/installmentsOptions.const";
import { useProductDetailsForm } from "@features/admin/hooks/product/useProductDetailsForm";
import { useUpdateProduct } from "@features/admin/hooks/product/useProductUpdate";
import type { ProductEditData } from "@features/admin/services/productEdit.service";
import type { ProductDetailsFormData } from "@features/admin/types/product/productDetailsFormData.types";
import { isApiError } from "@features/admin/utils/isApiError";
import { toSlug } from "@features/admin/utils/stringToSlug";
import type { CategoryWithSubs } from "@features/categories/types/category.types";

export function ProductDetailsTab({
  product,
  categories,
}: {
  product: ProductEditData;
  categories: CategoryWithSubs[];
}) {
  const slugTouched = useRef(Boolean(product.slug));
  const { register, handleSubmit, watch, setValue, setError, control, formState: { errors } } =
    useProductDetailsForm(product);
  const mutation = useUpdateProduct(product.id);

  const nameValue = watch("name");
  const selectedCategoryId = watch("category_id") ?? "";
  const subcategories = useMemo(
    () => categories.find((cat) => cat.id === selectedCategoryId)?.subcategories ?? [],
    [categories, selectedCategoryId],
  );

  useEffect(() => {
    const validSubIds = subcategories.map((s) => s.id);
    const current = watch("subcategory_ids") ?? [];
    const filtered = current.filter((id) => validSubIds.includes(id));
    if (filtered.length !== current.length) {
      setValue("subcategory_ids", filtered, { shouldDirty: true, shouldValidate: true });
    }
  }, [selectedCategoryId, subcategories, watch, setValue]);

  useEffect(() => {
    if (!slugTouched.current) {
      setValue("slug", toSlug(nameValue ?? ""), { shouldValidate: false });
    }
  }, [nameValue, setValue]);

  const categoryOptions = [
    { value: "", label: "Sem categoria" },
    ...categories.filter((c) => c.active).map((c) => ({ value: c.id, label: c.name_pt })),
  ];

  async function onSubmit(data: ProductDetailsFormData) {
    try {
      await mutation.mutateAsync(data);
      toast.success("Produto atualizado");
    } catch (err: unknown) {
      if (isApiError(err)) {
        if (err.status === 409) {
          setError("slug", { message: "Slug já em uso" });
          return;
        }
        toast.error(err.message);
        return;
      }
      toast.error("Erro inesperado");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              hint="Mantido manualmente após criação"
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input label="Preço (R$) *" placeholder="0,00" inputMode="decimal" {...register("price")} error={errors.price?.message} />
        <Input label="Preço Original (R$)" placeholder="0,00" inputMode="decimal" {...register("compare_at_price")} error={errors.compare_at_price?.message} hint="Preço riscado" />
        <Input label="Peso (g)" placeholder="150" inputMode="numeric" {...register("weight")} error={errors.weight?.message} />
        <Controller
          name="max_installments"
          control={control}
          render={({ field }) => (
            <Select label="Max. Parcelas" options={INSTALLMENTS_OPTIONS} value={field.value ?? "1"} onValueChange={field.onChange} />
          )}
        />
      </div>

      <ProductDetailsPhysicalSection
        register={register}
        control={control}
        categoryOptions={categoryOptions}
        selectedCategoryId={selectedCategoryId}
        subcategories={subcategories}
      />

      <ProductDetailsTextsSection
        register={register}
        control={control}
        errors={errors}
        isPending={mutation.isPending}
      />
    </form>
  );
}
