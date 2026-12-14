/**
 * Util: filterProductsByParams — filtra e ordena catálogo público pelos query params da URL.
 *
 * Aplica filtros de categoria, subcategoria, outlet/sale/new, cor, forma e critério de ordenação.
 *
 * Usado em: src/app/(app)/(mobile)/products/page.tsx.
 */
import type { Product } from "@features/products/types/product.types";
import type { ListingParams } from "@features/products/types/productsFindParams.types";

export function filterAndSortProducts(
  products: Product[],
  params: ListingParams,
): Product[] {
  let result = products.filter((p) => p.status === "active");

  if (params.category)
    result = result.filter((p) => p.category.slug === params.category);
  if (params.outlet === "true") result = result.filter((p) => p.isOutlet);
  if (params.sale === "true") result = result.filter((p) => p.isOnSale);
  if (params.new === "true") result = result.filter((p) => p.isNew);
  if (params.color)
    result = result.filter((p) =>
      p.variants.some((v) => v.color.slug === params.color),
    );
  if (params.shape)
    result = result.filter((p) => p.frameShape === params.shape);
  if (params.subcategory) {
    result = result.filter((p) =>
      p.subcategories?.some(
        (subcategory) => subcategory.slug === params.subcategory,
      ),
    );
  }

  switch (params.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "newest":
      result = [...result].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    case "rating":
      result = [...result].sort((a, b) => b.rating.average - a.rating.average);
      break;
    default:
      result = [...result].sort(
        (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0),
      );
  }

  return result;
}
