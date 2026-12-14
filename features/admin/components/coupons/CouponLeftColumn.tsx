/**
 * Coluna esquerda do formulário de cupons: identificação, tipo/valor do desconto e escopo.
 */
"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { DollarSign, FolderTree, Package, Percent, Truck } from "lucide-react";
import {
  CouponRadioOption,
  CouponSectionLabel,
} from "@features/admin/components/coupons/CouponFormPrimitives";
import {
  MultiSelectCategories,
  MultiSelectProducts,
} from "@features/admin/components/coupons/CouponScopeSelectors";
import { Input } from "@features/admin/components/primitives/Input";
import type {
  CategoryOption,
  CouponFormInput,
  CouponFormValues,
  CouponInitialData,
  ProductOption,
} from "@features/admin/schemas/couponFormClient.schema";

interface Props {
  mode: "create" | "edit";
  initialData?: CouponInitialData;
  products: ProductOption[];
  categories: CategoryOption[];
  discountType: CouponFormInput["discount_type"];
  appliesTo: CouponFormInput["applies_to"];
  control: Control<CouponFormInput, unknown, CouponFormValues>;
  register: UseFormRegister<CouponFormInput>;
  setValue: UseFormSetValue<CouponFormInput>;
  errors: FieldErrors<CouponFormInput>;
}

export function CouponLeftColumn(props: Props) {
  const { mode, initialData, products, categories, discountType, appliesTo, control, register, setValue, errors } = props;

  return (
    <div className="flex flex-col gap-6">
      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Identificação</CouponSectionLabel>
        <div className="flex flex-col gap-4">
          {mode === "edit" ? (
            <div>
              <label className="mb-2 block font-mono text-[11px] tracking-wider text-white/40 uppercase">
                {"// Código do cupom"}
              </label>
              <div className="flex w-full items-center border border-brand-pink/20 bg-brand-pink/5 px-4 py-2.5">
                <p className="font-poppins text-[13px] font-black tracking-widest text-brand-pink uppercase">
                  {initialData?.code}
                </p>
              </div>
              <p className="mt-1.5 font-mono text-[10px] tracking-wider text-white/30 uppercase">
                {"// Código imutável após criação"}
              </p>
            </div>
          ) : (
            <Input
              label="Código do cupom"
              placeholder="DESCONTO20"
              {...register("code")}
              onChange={(e) => setValue("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
              error={errors.code?.message}
              hint="Apenas A-Z, 0-9, _ ou -"
            />
          )}
          <Input
            label="Descrição (opcional)"
            placeholder="Ex: 20% off na primeira compra"
            {...register("description")}
            error={errors.description?.message}
          />
        </div>
      </div>

      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Tipo de Desconto</CouponSectionLabel>
        <div className="flex flex-col gap-2">
          <Controller
            control={control}
            name="discount_type"
            render={({ field }) => (
              <>
                <CouponRadioOption
                  value="percentage"
                  current={field.value}
                  onSelect={field.onChange}
                  label="Percentual"
                  icon={<Percent size={15} />}
                  description="Ex: 20% de desconto sobre o subtotal"
                />
                <CouponRadioOption
                  value="fixed"
                  current={field.value}
                  onSelect={field.onChange}
                  label="Valor fixo"
                  icon={<DollarSign size={15} />}
                  description="Ex: 50,00 de desconto (em reais)"
                />
                <CouponRadioOption
                  value="free_shipping"
                  current={field.value}
                  onSelect={(v) => {
                    field.onChange(v);
                    setValue("discount_value", 0);
                  }}
                  label="Frete grátis"
                  icon={<Truck size={15} />}
                  description="Zera o valor do frete no checkout"
                />
              </>
            )}
          />
        </div>
        {discountType !== "free_shipping" && (
          <div className="mt-4">
            <Input
              label={discountType === "percentage" ? "Valor do desconto" : "Valor do desconto (R$)"}
              placeholder="0,00"
              inputMode={discountType === "percentage" ? "numeric" : "decimal"}
              {...register("discount_value")}
              error={errors.discount_value?.message}
              suffix={
                <span className="pr-3 font-mono text-[12px] text-white/30">
                  {discountType === "percentage" ? "%" : "R$"}
                </span>
              }
            />
          </div>
        )}
        {discountType === "percentage" && (
          <div className="mt-3">
            <Input
              label="Desconto máximo (R$) (opcional)"
              placeholder="0,00"
              inputMode="decimal"
              {...register("max_discount_cents")}
              error={errors.max_discount_cents?.message}
              suffix={<span className="pr-3 font-mono text-[12px] text-white/30">R$</span>}
            />
          </div>
        )}
      </div>

      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Aplicação</CouponSectionLabel>
        <div className="flex flex-col gap-2">
          <Controller
            control={control}
            name="applies_to"
            render={({ field }) => (
              <>
                <CouponRadioOption value="all" current={field.value} onSelect={field.onChange} label="Todos os produtos" />
                <CouponRadioOption value="products" current={field.value} onSelect={field.onChange} label="Produtos específicos" icon={<Package size={15} />} />
                <CouponRadioOption value="categories" current={field.value} onSelect={field.onChange} label="Categorias específicas" icon={<FolderTree size={15} />} />
              </>
            )}
          />
        </div>
        {appliesTo === "products" && (
          <div className="mt-4">
            <Controller
              control={control}
              name="applicable_product_ids"
              render={({ field }) => (
                <MultiSelectProducts selected={field.value ?? []} onChange={field.onChange} products={products} error={errors.applicable_product_ids?.message} />
              )}
            />
          </div>
        )}
        {appliesTo === "categories" && (
          <div className="mt-4">
            <Controller
              control={control}
              name="applicable_categories"
              render={({ field }) => (
                <MultiSelectCategories selected={field.value ?? []} onChange={field.onChange} categories={categories} error={errors.applicable_categories?.message} />
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
}
