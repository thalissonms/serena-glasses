/**
 * Page: /admin/banners — configuração de banners promocionais e highlight da home.
 */
import BannersListClient from "@features/admin/components/banners/BannersListClient";
import SiteHighlightClient from "@features/admin/components/banners/SiteHighlightClient";
import { getActiveHomeSectionTitles } from "@features/admin/services/homeSectionsAdmin.service";
import { getSiteBannersList } from "@features/admin/services/siteBannersList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function BannersPage() {
  await requireAdmin("/admin/login");
  const [banners, sectionTitles] = await Promise.all([
    getSiteBannersList(),
    getActiveHomeSectionTitles(),
  ]);

  return (
    <div className="flex flex-col gap-12 p-8">
      <SiteHighlightClient sectionTitles={sectionTitles} />
      <BannersListClient banners={banners} />
    </div>
  );
}
