/**
 * Page: /admin/coupons/usage — histórico analítico de uso de cupons promocionais.
 */
import { CouponUsageClient } from "@features/admin/components/coupons/CouponUsageClient";
import { getCouponUsageRecords } from "@features/admin/services/couponUsage.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2CouponUsagePage() {
  await requireAdmin("/admin/login");
  const usages = await getCouponUsageRecords();
  return <CouponUsageClient usages={usages} />;
}
