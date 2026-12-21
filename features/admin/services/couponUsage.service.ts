/**
 * Service: getCouponUsageRecords — histórico de resgates de cupons em `/admin/coupons/usage`.
 */
import type { CouponUsageRecord } from "@features/admin/components/coupons/CouponUsageClient";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getCouponUsageRecords(): Promise<CouponUsageRecord[]> {
  const { data: raw } = await getSupabaseServer()
    .from("coupon_usages")
    .select("id, coupon_id, order_id, email, discount_applied_cents, created_at, coupons(code, discount_type)")
    .order("created_at", { ascending: false })
    .limit(1000);

  return (raw ?? []).map((r) => {
    const couponRaw = r.coupons as
      | { code: string; discount_type: string }
      | { code: string; discount_type: string }[]
      | null;
    const coupon = Array.isArray(couponRaw) ? couponRaw[0] : couponRaw;

    return {
      id: r.id,
      coupon_id: r.coupon_id,
      coupon_code: coupon?.code ?? r.coupon_id,
      discount_type: coupon?.discount_type ?? "fixed",
      order_id: r.order_id ?? null,
      user_email: (r.email as string | null) ?? null,
      discount_amount_cents: Number(r.discount_applied_cents ?? 0),
      created_at: r.created_at ?? "",
    };
  });
}
