/**
 * Page: /admin/products/new — página server-side de criação de produto.
 */
import ProductCreateClient from "@features/admin/components/products/ProductCreateClient";
import { getCategoriesList } from "@features/admin/services/categoriesList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function AdminV2ProductNewPage() {
  await requireAdmin("/admin/login");
  const categories = await getCategoriesList();

  return <ProductCreateClient categories={categories} />;
}
