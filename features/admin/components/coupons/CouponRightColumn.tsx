/**
 * Coluna direita do formulário de cupons: pedido mínimo, limites de uso, validade e status.
 */
"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import {
  CouponSectionLabel,
  CouponToggle,
} from "@features/admin/components/coupons/CouponFormPrimitives";
import { Input } from "@features/admin/components/primitives/Input";
import type {
  CouponFormInput,
  CouponFormValues,
} from "@features/admin/schemas/couponFormClient.schema";

interface CouponRightColumnProps {
  control: Control<CouponFormInput, unknown, CouponFormValues>;
  register: UseFormRegister<CouponFormInput>;
  errors: FieldErrors<CouponFormInput>;
}

export function CouponRightColumn({ control, register, errors }: CouponRightColumnProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Condições</CouponSectionLabel>
        <div className="flex flex-col gap-4">
          <Input
            label="Pedido mínimo (R$)"
            placeholder="0,00"
            inputMode="decimal"
            {...register("min_order_cents")}
            error={errors.min_order_cents?.message}
            hint="0 = sem valor mínimo · Ex: 100,00"
            suffix={<span className="pr-3 font-mono text-[12px] text-white/30">{"// R$"}</span>}
          />
          <Controller
            control={control}
            name="first_purchase_only"
            render={({ field }) => (
              <CouponToggle
                checked={field.value}
                onChange={field.onChange}
                label="Apenas primeira compra"
              />
            )}
          />
        </div>
      </div>

      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Limites de Uso</CouponSectionLabel>
        <div className="flex flex-col gap-4">
          <Controller
            control={control}
            name="usage_limit_total"
            render={({ field }) => (
              <Input
                label="Limite total de usos (opcional)"
                type="number"
                min={1}
                step={1}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(e.target.value === "" ? null : e.target.valueAsNumber)
                }
                error={errors.usage_limit_total?.message}
                hint="Vazio = sem limite de usos totais"
              />
            )}
          />
          <Controller
            control={control}
            name="usage_limit_per_email"
            render={({ field }) => (
              <Input
                label="Limite por e-mail"
                type="number"
                min={1}
                step={1}
                value={field.value ?? 1}
                onChange={(e) => field.onChange(e.target.valueAsNumber || 1)}
                error={errors.usage_limit_per_email?.message}
                hint="Quantas vezes o mesmo e-mail pode usar este cupom"
              />
            )}
          />
        </div>
      </div>

      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Validade</CouponSectionLabel>
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-2 block font-mono text-[11px] tracking-wider text-white/40 uppercase">
              {"// Válido a partir de (opcional)"}
            </label>
            <input
              type="datetime-local"
              {...register("valid_from")}
              className="w-full border border-brand-pink/15 bg-transparent px-3 py-2.5 font-mono text-[13px] text-white scheme-dark outline-none focus:border-brand-pink"
            />
          </div>
          <div>
            <label className="mb-2 block font-mono text-[11px] tracking-wider text-white/40 uppercase">
              {"// Válido até (opcional)"}
            </label>
            <input
              type="datetime-local"
              {...register("valid_until")}
              className="w-full border border-brand-pink/15 bg-transparent px-3 py-2.5 font-mono text-[13px] text-white scheme-dark outline-none focus:border-brand-pink"
            />
          </div>
        </div>
      </div>

      <div className="border border-white/8 bg-[#111] p-5 shadow-[4px_4px_0_rgba(255,0,182,0.12)]">
        <CouponSectionLabel>Status</CouponSectionLabel>
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <CouponToggle
              checked={field.value}
              onChange={field.onChange}
              label={field.value ? "Cupom ativo" : "Cupom inativo"}
            />
          )}
        />
      </div>
    </div>
  );
}
