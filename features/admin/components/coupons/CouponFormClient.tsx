/**
 * Component: CouponFormClient — coordena criação e edição de cupons promocionais.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ChevronLeft, Save, Tag } from "lucide-react";
import { toast } from "sonner";
import { CouponLeftColumn } from "@features/admin/components/coupons/CouponLeftColumn";
import { CouponRightColumn } from "@features/admin/components/coupons/CouponRightColumn";
import { Button } from "@features/admin/components/primitives/Button";
import {
  couponFormClientSchema,
  type CouponFormInput,
  type CouponFormValues,
} from "@features/admin/schemas/couponFormClient.schema";
import { centsToDisplay } from "@features/admin/utils/centsToDisplay";
import { toDatetimeLocal, toISO } from "@features/admin/utils/datetimeInputs";
import type {
  CouponCategoryOption,
  CouponInitialData,
  CouponProductOption,
} from "@features/coupons/types/coupon.types";

export type {
  CouponCategoryOption as CategoryOption,
  CouponInitialData,
  CouponProductOption as ProductOption,
};

interface Props {
  mode: "create" | "edit";
  initialData?: CouponInitialData;
  products: CouponProductOption[];
  categories: CouponCategoryOption[];
}

export function CouponFormClient({ mode, initialData, products, categories }: Props) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CouponFormInput, unknown, CouponFormValues>({
    resolver: zodResolver(couponFormClientSchema),
    defaultValues: {
      code: initialData?.code ?? "",
      description: initialData?.description ?? "",
      discount_type: initialData?.discount_type ?? "percentage",
      discount_value:
        initialData?.discount_type === "fixed" && initialData?.discount_value
          ? centsToDisplay(initialData.discount_value)
          : (initialData?.discount_value?.toString() ?? "10"),
      max_discount_cents: initialData?.max_discount_cents
        ? centsToDisplay(initialData.max_discount_cents)
        : "",
      min_order_cents: initialData?.min_order_cents
        ? centsToDisplay(initialData.min_order_cents)
        : "0,00",
      first_purchase_only: initialData?.first_purchase_only ?? false,
      applies_to: initialData?.applies_to ?? "all",
      applicable_product_ids: initialData?.applicable_product_ids ?? [],
      applicable_categories: initialData?.applicable_categories ?? [],
      usage_limit_total: initialData?.usage_limit_total ?? null,
      usage_limit_per_email: initialData?.usage_limit_per_email ?? 1,
      valid_from: toDatetimeLocal(initialData?.valid_from),
      valid_until: toDatetimeLocal(initialData?.valid_until),
      active: initialData?.active ?? true,
    },
  });

  const discountType = watch("discount_type");
  const appliesTo = watch("applies_to");

  async function onSubmit(data: CouponFormValues) {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        code: data.code.toUpperCase().trim(),
        discount_value:
          data.discount_type === "free_shipping"
            ? 0
            : data.discount_type === "fixed"
              ? Math.round(Number(data.discount_value) * 100)
              : Number(data.discount_value),
        max_discount_cents:
          data.discount_type === "percentage" && data.max_discount_cents
            ? Math.round(Number(data.max_discount_cents) * 100)
            : null,
        min_order_cents: data.min_order_cents ? Math.round(Number(data.min_order_cents) * 100) : 0,
        applicable_product_ids: data.applies_to === "products" ? data.applicable_product_ids : null,
        applicable_categories: data.applies_to === "categories" ? data.applicable_categories : null,
        valid_from: toISO(data.valid_from),
        valid_until: toISO(data.valid_until) ?? null,
      };

      const url = mode === "create" ? "/api/admin/coupons" : `/api/admin/coupons/${initialData!.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 409) {
        toast.error("Código de cupom já está em uso");
        return;
      }
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(body.error ?? "Erro ao salvar cupom");
        return;
      }

      const result = (await res.json()) as { id?: string };
      toast.success(mode === "create" ? "Cupom criado!" : "Cupom atualizado!");
      if (mode === "create" && result.id) router.push(`/admin/coupons/${result.id}`);
      else router.refresh();
    } catch {
      toast.error("Erro inesperado ao salvar");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/coupons")}
            className="border border-white/8 p-2 text-white/25 hover:border-white/20 hover:text-white/70"
          >
            <ChevronLeft size={17} />
          </button>
          <div>
            <div className="mb-0.5 flex items-center gap-2">
              <Tag size={19} className="text-brand-pink" />
              <h1 className="font-poppins font-black text-xl tracking-wide text-white">
                {mode === "create" ? "NOVO CUPOM" : `EDITAR: ${initialData?.code}`}
              </h1>
            </div>
            <p className="font-mono text-[11px] tracking-widest text-white/25 uppercase">
              {`// ${mode === "create" ? "Criar novo cupom de desconto" : "Editar configurações do cupom"}`}
            </p>
          </div>
        </div>
        <Button type="submit" variant="primary" size="md" loading={isSubmitting}>
          <Save size={15} />
          {mode === "create" ? "Criar Cupom" : "Salvar"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CouponLeftColumn
          mode={mode}
          initialData={initialData}
          products={products}
          categories={categories}
          discountType={discountType}
          appliesTo={appliesTo}
          control={control}
          register={register}
          setValue={setValue}
          errors={errors}
        />
        <CouponRightColumn control={control} register={register} errors={errors} />
      </div>

      <div className="flex items-center justify-between border border-white/8 bg-white/1 p-4">
        <button
          type="button"
          onClick={() => router.push("/admin/coupons")}
          className="font-mono text-[11px] tracking-widest text-white/25 uppercase hover:text-white/60"
        >
          {"// ← Voltar para cupons"}
        </button>
        <Button type="submit" variant="primary" size="md" loading={isSubmitting}>
          <Save size={15} />
          {mode === "create" ? "Criar Cupom" : "Salvar Alterações"}
        </Button>
      </div>
    </form>
  );
}
