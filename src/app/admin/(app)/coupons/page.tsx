/**
 * Page: /admin/coupons — listagem e gerenciamento de cupons de desconto.
 */
import { CouponsListClient } from "@features/admin/components/coupons/CouponsListClient";
import { getCouponsListWithUsage } from "@features/admin/services/couponsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function CouponsPage() {
  await requireAdmin("/admin/login");
  const rows = await getCouponsListWithUsage();

  return (
    <div className="p-8">
      <CouponsListClient coupons={rows} />
    </div>
  );
}
