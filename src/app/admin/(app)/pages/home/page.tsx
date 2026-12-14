/**
 * Page: /admin/pages/home — gerenciamento das seções dinâmicas da página inicial.
 */
import HomeSectionsListClient from "@features/admin/components/homeSections/HomeSectionsListClient";
import { getCategoriesWithSubs } from "@features/admin/services/categoriesList.service";
import { getAdminHomeSections } from "@features/admin/services/homeSectionsAdmin.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function AdminHomePageConfig() {
  await requireAdmin("/admin/login");
  const [homeSections, categories] = await Promise.all([
    getAdminHomeSections(),
    getCategoriesWithSubs(),
  ]);

  return (
    <div className="p-8">
      <HomeSectionsListClient initialSections={homeSections} categories={categories} />
    </div>
  );
}
