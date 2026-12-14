/**
 * Service: couponsList — consultas administrativas de cupons, usos agregados e opções de formulário.
 *
 * Consome tipos canônicos de @features/coupons/types/coupon.types (sem importar componentes).
 *
 * Usado em: admin/coupons/* pages.
 */
import {
  isCouponAppliesTo,
  isCouponDiscountType,
  type CouponCategoryOption,
  type CouponInitialData,
  type CouponProductOption,
  type CouponRow,
} from "@features/coupons/types/coupon.types";
import type { Tables } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

function toCouponRow(c: Tables<"coupons">, usageCount: number): CouponRow {
  return {
    id: c.id,
    code: c.code,
    description: c.description,
    discount_type: isCouponDiscountType(c.discount_type) ? c.discount_type : "percentage",
    discount_value: c.discount_value,
    max_discount_cents: c.max_discount_cents,
    min_order_cents: c.min_order_cents,
    first_purchase_only: c.first_purchase_only,
    free_shipping: c.free_shipping,
    applies_to: isCouponAppliesTo(c.applies_to) ? c.applies_to : "all",
    usage_limit_total: c.usage_limit_total,
    usage_limit_per_email: c.usage_limit_per_email,
    valid_from: c.valid_from,
    valid_until: c.valid_until,
    active: c.active,
    created_at: c.created_at,
    usage_count: usageCount,
  };
}

function toCouponInitialData(c: Tables<"coupons">): CouponInitialData {
  return {
    id: c.id,
    code: c.code,
    description: c.description,
    discount_type: isCouponDiscountType(c.discount_type) ? c.discount_type : "percentage",
    discount_value: c.discount_value,
    max_discount_cents: c.max_discount_cents,
    min_order_cents: c.min_order_cents,
    first_purchase_only: c.first_purchase_only,
    free_shipping: c.free_shipping,
    applies_to: isCouponAppliesTo(c.applies_to) ? c.applies_to : "all",
    applicable_product_ids: c.applicable_product_ids,
    applicable_categories: c.applicable_categories,
    usage_limit_total: c.usage_limit_total,
    usage_limit_per_email: c.usage_limit_per_email,
    valid_from: c.valid_from,
    valid_until: c.valid_until,
    active: c.active,
  };
}

export async function getCouponsListWithUsage(): Promise<CouponRow[]> {
  const supabase = getSupabaseServer();
  const [{ data: coupons }, { data: usageData }] = await Promise.all([
    supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    supabase.from("coupon_usages").select("coupon_id"),
  ]);

  const usageMap = (usageData ?? []).reduce<Record<string, number>>((acc, u) => {
    if (u.coupon_id) acc[u.coupon_id] = (acc[u.coupon_id] ?? 0) + 1;
    return acc;
  }, {});

  return (coupons ?? []).map((c) => toCouponRow(c, usageMap[c.id] ?? 0));
}

export async function getCouponFormOptions(): Promise<{
  products: CouponProductOption[];
  categories: CouponCategoryOption[];
}> {
  const supabase = getSupabaseServer();
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from("products").select("id, name, code").order("name"),
    supabase.from("categories").select("slug, name_pt").order("name_pt"),
  ]);

  return {
    products: (products ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      code: p.code ?? null,
    })),
    categories: (categories ?? []).map((c) => ({
      slug: c.slug,
      name_pt: c.name_pt ?? c.slug,
    })),
  };
}

export async function getCouponEditFormData(id: string): Promise<{
  coupon: CouponInitialData;
  products: CouponProductOption[];
  categories: CouponCategoryOption[];
} | null> {
  const supabase = getSupabaseServer();
  const [{ data: coupon }, options] = await Promise.all([
    supabase.from("coupons").select("*").eq("id", id).maybeSingle(),
    getCouponFormOptions(),
  ]);

  if (!coupon) return null;

  return {
    coupon: toCouponInitialData(coupon),
    ...options,
  };
}
