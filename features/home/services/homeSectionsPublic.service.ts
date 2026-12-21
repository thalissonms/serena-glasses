/**
 * Serviço público de consulta de seções ativas da home e resolução de produtos sem consultas redundantes.
 */
import {
  isHomeSectionType,
  type DbHomeSection,
  type PublicHomeSection,
} from "@features/home/types/homeSection.types";
import {
  getAllProducts,
  getFeaturedProducts,
  getNewProducts,
  getPromotionProducts,
  getSaleProducts,
} from "@features/products/services/productService";
import type { Product } from "@features/products/types/product.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export type { DbHomeSection, PublicHomeSection };

export async function getPublicHomeSections(): Promise<PublicHomeSection[]> {
  const supabase = getSupabaseServer();
  const { data: sections, error } = await supabase
    .from("home_sections")
    .select("*")
    .eq("active", true)
    .order("display_order", { ascending: true });

  if (error || !sections) {
    console.error("Error fetching home sections:", error);
    return [];
  }

  let allProductsPromise: Promise<Product[]> | null = null;
  const loadAllProductsOnce = () => {
    allProductsPromise ??= getAllProducts();
    return allProductsPromise;
  };

  const validSections: DbHomeSection[] = sections
    .filter((s) => isHomeSectionType(s.type))
    .map((s) => ({
      id: s.id,
      title_pt: s.title_pt,
      type: s.type as DbHomeSection["type"],
      is_special_component: s.is_special_component,
      category_id: s.category_id,
      subcategory_id: s.subcategory_id,
      display_order: s.display_order,
      active: s.active,
    }));

  return Promise.all(
    validSections.map(async (section) => {
      let products: Product[] = [];
      try {
        switch (section.type) {
          case "manual": {
            const [{ data: manualLinks, error: manualErr }, allProducts] = await Promise.all([
              supabase
                .from("home_section_products")
                .select("product_id")
                .eq("section_id", section.id)
                .order("position", { ascending: true }),
              loadAllProductsOnce(),
            ]);
            if (manualErr) console.error("Error fetching manual links for section", section.id, manualErr);
            if (manualLinks && manualLinks.length > 0) {
              const byId = new Map(allProducts.map((p) => [p.id, p]));
              products = manualLinks.map((l: { product_id: string }) => byId.get(l.product_id)).filter(Boolean) as Product[];
            }
            break;
          }
          case "is_new":
            products = await getNewProducts();
            break;
          case "is_outlet":
            products = await getPromotionProducts();
            break;
          case "is_sale":
            products = await getSaleProducts();
            break;
          case "featured":
            products = await getFeaturedProducts();
            break;
          case "category":
            if (section.category_id) {
              const allProducts = await loadAllProductsOnce();
              products = allProducts.filter((p) => p.category?.id === section.category_id);
            }
            break;
          case "subcategory":
            if (section.subcategory_id) {
              const allProducts = await loadAllProductsOnce();
              products = allProducts.filter((p) => p.subcategories?.some((sub) => sub.id === section.subcategory_id));
            }
            break;
        }
      } catch (e) {
        console.error(`Error resolving products for section ${section.id}`, e);
      }

      return {
        id: section.id,
        title_pt: section.title_pt,
        type: section.type,
        is_special_component: section.is_special_component,
        products,
      };
    }),
  );
}
