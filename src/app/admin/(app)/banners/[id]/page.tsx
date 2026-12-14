/**
 * Page: /admin/banners/[id] — edição de banner promocional existente.
 */
import { notFound } from "next/navigation";
import BannerFormClient from "@features/admin/components/banners/BannerFormClient";
import { getSiteBannerById } from "@features/admin/services/siteBannersList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function BannerEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("/admin/login");
  const { id } = await params;
  const banner = await getSiteBannerById(id);
  if (!banner) notFound();

  return (
    <div className="p-8">
      <BannerFormClient banner={banner} />
    </div>
  );
}
