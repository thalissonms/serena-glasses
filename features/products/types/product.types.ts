/**
 * Types: product — contratos de domínio do catálogo derivados de product.schema.
 *
 * Unifica props de cards/info e elimina duplicações estruturais em componentes.
 *
 * Usado em: features/products/*, features/search/*, features/home/*, admin/services/*.
 */
import type { z } from "zod";
import type { CategoryRef, SubcategoryRef } from "@features/categories/types/category.types";
import type {
  frameMaterialEnum,
  frameShapeEnum,
  lensTypeEnum,
  productColorSchema,
  productFiltersSchema,
  productImageSchema,
  productRatingSchema,
  productSchema,
  productSeoSchema,
  productSortByEnum,
  productStatusEnum,
  productVariantSchema,
} from "@features/products/schemas/product.schema";

export type { CategoryRef, SubcategoryRef };

export type FrameShape = z.infer<typeof frameShapeEnum>;
export type FrameMaterial = z.infer<typeof frameMaterialEnum>;
export type LensType = z.infer<typeof lensTypeEnum>;
export type ProductStatus = z.infer<typeof productStatusEnum>;
export type ProductSortBy = z.infer<typeof productSortByEnum>;

export type ProductColor = z.infer<typeof productColorSchema>;
export type ColorInfo = ProductColor;
export type ProductImage = z.infer<typeof productImageSchema>;
export type ProductVariant = z.infer<typeof productVariantSchema>;
export type ProductRating = z.infer<typeof productRatingSchema>;
export type ProductSeo = z.infer<typeof productSeoSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductFilters = z.infer<typeof productFiltersSchema>;

export interface ProductCardProps {
  product: Product;
  index?: number;
}

export interface ProductInfoProps {
  product: Product;
  selectedColor: number;
  onColorChange: (index: number) => void;
}
