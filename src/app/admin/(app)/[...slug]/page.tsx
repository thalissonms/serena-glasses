/**
 * Page: /admin/[...slug] — catch-all protegido para sub-rotas em desenvolvimento no admin.
 */
import { AdminNotFoundClient } from "@features/admin/components/layout/AdminNotFoundClient";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string[] }>;
}

export default async function AdminV2CatchAllPage({ params }: Props) {
  await requireAdmin("/admin/login");
  const { slug } = await params;
  return <AdminNotFoundClient slug={slug} />;
}
