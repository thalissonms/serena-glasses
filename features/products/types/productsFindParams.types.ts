/**
 * Types: productsFindParams — query params suportados na listagem pública /products.
 *
 * Modela filtros de categoria, subcategoria, badges promocionais, cor, forma e ordenação.
 *
 * Usado em: src/app/(app)/(mobile)/products/page.tsx, ProductsPageContent, filterProductsByParams.
 */
export type ListingParams = {
  category?: string;
  subcategory?: string;
  outlet?: string;
  sale?: string;
  new?: string;
  sort?: string;
  color?: string;
  shape?: string;
};
