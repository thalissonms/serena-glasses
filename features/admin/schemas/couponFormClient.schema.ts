/**
 * Schema: couponFormClient — validação RHF para criação e edição de cupons no painel admin.
 *
 * Suporta formatação decimal PT-BR/EN e reutiliza regras cruzadas de couponCreate.schema.
 *
 * Usado em: features/admin/components/coupons/CouponFormClient.tsx.
 */
import { z } from "zod";
import { applyCouponCrossFieldIssues } from "@features/admin/schemas/couponCreate.schema";
import {
  COUPON_APPLIES_TO,
  COUPON_DISCOUNT_TYPES,
  type CategoryOption,
  type CouponCategoryOption,
  type CouponInitialData,
  type CouponProductOption,
  type ProductOption,
} from "@features/coupons/types/coupon.types";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export type {
  CategoryOption,
  CouponCategoryOption,
  CouponInitialData,
  CouponProductOption,
  ProductOption,
};

const COUPON_CODE_REGEX = /^[A-Z0-9_-]+$/;

function parseLocaleDecimal(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const normalized = trimmed.includes(",")
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed;
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return NaN;
  return parseFloat(normalized);
}

const priceStringSchema = z
  .union([z.string(), z.number()])
  .refine((v) => {
    if (v === "" || v == null) return true;
    if (typeof v === "number") return Number.isFinite(v) && v >= 0;
    const n = parseLocaleDecimal(v);
    return !Number.isNaN(n) && n >= 0;
  }, "Valor inválido")
  .transform((v) => {
    if (v === "" || v == null) return 0;
    if (typeof v === "number") return v;
    return parseLocaleDecimal(v);
  });

export const couponFormClientSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Mínimo 3 caracteres")
      .max(40, "Máximo 40 caracteres")
      .regex(COUPON_CODE_REGEX, "Use apenas A-Z, 0-9, _ ou -"),
    description: z.string().trim().max(200, "Máximo 200 caracteres").optional(),
    discount_type: z.enum(COUPON_DISCOUNT_TYPES),
    discount_value: priceStringSchema,
    max_discount_cents: priceStringSchema.nullable().optional(),
    min_order_cents: priceStringSchema,
    first_purchase_only: z.boolean(),
    applies_to: z.enum(COUPON_APPLIES_TO),
    applicable_product_ids: z.array(dbIdSchema).nullable().optional(),
    applicable_categories: z.array(z.string().trim().min(1)).nullable().optional(),
    usage_limit_total: z.number().int().positive("Deve ser > 0").nullable().optional(),
    usage_limit_per_email: z.number().int().positive("Deve ser > 0"),
    valid_from: z.string().optional(),
    valid_until: z.string().nullable().optional(),
    active: z.boolean(),
  })
  .superRefine((d, ctx) => applyCouponCrossFieldIssues(d, ctx));

export type CouponFormInput = z.input<typeof couponFormClientSchema>;
export type CouponFormValues = z.infer<typeof couponFormClientSchema>;
