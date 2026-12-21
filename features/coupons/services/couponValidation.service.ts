/**
 * Serviço de validação server-side de cupons de desconto.
 * Resolve preços, produto real da variante e categoria no Supabase (nunca confia no client).
 */
import { STOCK_RESERVING_STATUSES } from "@features/orders/consts/orders.const";
import { COUPON_ERRORS } from "@features/coupons/consts/coupon.const";
import {
  isCouponDiscountType,
  type CouponValidationResult,
} from "@features/coupons/types/coupon.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export interface ValidateCouponInput {
  code: string;
  items: { variantId: string; productId?: string; quantity: number }[];
  email?: string;
  cpf?: string;
}

function getCpfFormats(rawCpf?: string): string[] {
  const digits = rawCpf?.replace(/\D/g, "") ?? "";
  if (!digits) return [];
  if (digits.length !== 11) return [digits];
  const formatted = digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  return [digits, formatted];
}

export async function validateCoupon(input: ValidateCouponInput): Promise<CouponValidationResult> {
  const { code, items, email, cpf } = input;

  const { data: coupon } = await getSupabaseServer()
    .from("coupons")
    .select("*")
    .eq("code", code.toUpperCase().trim())
    .maybeSingle();

  if (!coupon) return { ok: false, error: COUPON_ERRORS.NOT_FOUND };
  if (!coupon.active) return { ok: false, error: COUPON_ERRORS.INACTIVE };

  const now = new Date();
  if (new Date(coupon.valid_from) > now) return { ok: false, error: COUPON_ERRORS.NOT_STARTED };
  if (coupon.valid_until && new Date(coupon.valid_until) < now) {
    return { ok: false, error: COUPON_ERRORS.EXPIRED };
  }

  const variantIds = Array.from(new Set(items.map((i) => i.variantId)));
  const { data: dbVariants } = await getSupabaseServer()
    .from("product_variants")
    .select("id, product_id, products(id, price, category_id, categories(slug))")
    .in("id", variantIds);

  const priceMap: Record<string, number> = {};
  const productIdByVariant: Record<string, string> = {};
  const categoryByVariant: Record<string, string | null> = {};

  for (const v of dbVariants ?? []) {
    productIdByVariant[v.id] = v.product_id as string;
    const product = Array.isArray(v.products) ? v.products[0] : v.products;
    if (product && typeof product.price === "number") {
      priceMap[v.id] = Math.round(product.price);
      const rawCat = (product as { categories?: { slug: string } | { slug: string }[] | null }).categories;
      const cat = Array.isArray(rawCat) ? rawCat[0] : rawCat;
      categoryByVariant[v.id] = cat?.slug ?? null;
    }
  }

  let eligibleItems = items;
  if (coupon.applies_to === "products" && coupon.applicable_product_ids?.length) {
    const allowed = new Set(coupon.applicable_product_ids as string[]);
    eligibleItems = items.filter((i) => allowed.has(productIdByVariant[i.variantId] ?? ""));
  } else if (coupon.applies_to === "categories" && coupon.applicable_categories?.length) {
    const allowed = new Set(coupon.applicable_categories as string[]);
    eligibleItems = items.filter((i) => allowed.has(categoryByVariant[i.variantId] ?? ""));
  }

  if (eligibleItems.length === 0) {
    return { ok: false, error: COUPON_ERRORS.NOT_APPLICABLE };
  }

  const eligibleSubtotal = eligibleItems.reduce(
    (sum, i) => sum + (priceMap[i.variantId] ?? 0) * i.quantity,
    0,
  );

  if (eligibleSubtotal < coupon.min_order_cents) {
    return { ok: false, error: COUPON_ERRORS.MIN_ORDER };
  }

  if (coupon.usage_limit_total != null) {
    const { count } = await getSupabaseServer()
      .from("coupon_usages")
      .select("*", { count: "exact", head: true })
      .eq("coupon_id", coupon.id);
    if ((count ?? 0) >= coupon.usage_limit_total) {
      return { ok: false, error: COUPON_ERRORS.USAGE_EXHAUSTED };
    }
  }

  if (email) {
    const normalizedEmail = email.toLowerCase().trim();
    const { count: emailCount } = await getSupabaseServer()
      .from("coupon_usages")
      .select("*", { count: "exact", head: true })
      .eq("coupon_id", coupon.id)
      .eq("email", normalizedEmail);
    if ((emailCount ?? 0) >= coupon.usage_limit_per_email) {
      return { ok: false, error: COUPON_ERRORS.USAGE_LIMIT_USER };
    }

    if (coupon.first_purchase_only) {
      const cpfVariants = getCpfFormats(cpf);
      const checks = [
        getSupabaseServer()
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("email", normalizedEmail)
          .in("status", [...STOCK_RESERVING_STATUSES]),
        ...(cpfVariants.length > 0
          ? [
              getSupabaseServer()
                .from("orders")
                .select("*", { count: "exact", head: true })
                .in("cpf", cpfVariants)
                .in("status", [...STOCK_RESERVING_STATUSES]),
            ]
          : []),
      ];

      const results = await Promise.all(checks);
      if (results.some((r) => (r.count ?? 0) > 0)) {
        return { ok: false, error: COUPON_ERRORS.FIRST_PURCHASE_ONLY };
      }
    }
  }

  let discount = 0;
  if (coupon.discount_type === "percentage") {
    discount = Math.floor((eligibleSubtotal * coupon.discount_value) / 100);
  } else if (coupon.discount_type === "fixed") {
    discount = Math.min(coupon.discount_value, eligibleSubtotal);
  }
  if (coupon.max_discount_cents != null && coupon.discount_type !== "free_shipping") {
    discount = Math.min(discount, coupon.max_discount_cents);
  }

  if (!isCouponDiscountType(coupon.discount_type)) {
    return { ok: false, error: COUPON_ERRORS.NOT_FOUND };
  }

  return {
    ok: true,
    coupon: {
      coupon_id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      discount_applied_cents: discount,
      free_shipping: Boolean(coupon.free_shipping || coupon.discount_type === "free_shipping"),
    },
  };
}
