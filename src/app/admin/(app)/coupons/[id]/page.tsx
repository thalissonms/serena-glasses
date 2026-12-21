/**
 * Page: /admin/coupons/[id] — edição de cupom existente.
 */
import { notFound } from "next/navigation";
import { CouponFormClient } from "@features/admin/components/coupons/CouponFormClient";
import { getCouponEditFormData } from "@features/admin/services/couponsList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function CouponEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("/admin/login");
  const { id } = await params;
  const data = await getCouponEditFormData(id);
  if (!data) notFound();

  return (
    <div className="p-8">
      <CouponFormClient
        mode="edit"
        initialData={data.coupon}
        products={data.products}
        categories={data.categories}
      />
    </div>
  );
}
