/**
 * Page: /admin/orders/[id] — detalhe completo de pedido no painel admin.
 */
import { notFound } from "next/navigation";
import { OrderDetailClient } from "@features/admin/components/orders/OrderDetailClient";
import { getOrderDetail } from "@features/admin/services/orderDetail.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminV2OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("/admin/login");
  const { id } = await params;
  const data = await getOrderDetail(id);
  if (!data) notFound();

  return <OrderDetailClient order={data.order} items={data.items} events={data.events} />;
}
