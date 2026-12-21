/**
 * Page: /admin/coupons/new — criação de novo cupom promocional.
 */
import { CouponFormClient } from "@features/admin/components/coupons/CouponFormClient";
import { getCouponFormOptions } from "@features/admin/services/couponsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function CouponNewPage() {
  await requireAdmin("/admin/login");
  const { products, categories } = await getCouponFormOptions();

  return (
    <div className="p-8">
      <CouponFormClient mode="create" products={products} categories={categories} />
    </div>
  );
}
