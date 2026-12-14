/**
 * Schema: product — validadores Zod v4 de produto, variantes, filtros e subdocumentos do catálogo.
 *
 * Fonte da verdade dos enums de armação, lentes e ordenação derivados por @features/products/types.
 *
 * Usado em: features/products/types/product.types, testes unitários de catálogo.
 */
import { z } from "zod";
import {
  dbIdSchema,
  hexColorSchema,
  httpUrlSchema,
  isoDatetimeSchema,
  shortSlugSchema,
  slugSchema,
} from "@shared/schemas/primitives.schema";

export const FRAME_SHAPES = [
  "round",
  "square",
  "cat-eye",
  "aviator",
  "rectangle",
  "oversized",
  "geometric",
  "butterfly",
] as const;

export const FRAME_MATERIALS = [
  "acetate",
  "metal",
  "mixed",
  "plastic",
  "titanium",
] as const;

export const LENS_TYPES = [
  "polarized",
  "gradient",
  "mirrored",
  "solid",
  "photochromic",
] as const;

export const PRODUCT_STATUSES = [
  "active",
  "draft",
  "archived",
] as const;

export const PRODUCT_SORT_OPTIONS = [
  "price-asc",
  "price-desc",
  "newest",
  "rating",
  "name-asc",
  "name-desc",
  "featured",
] as const;

export const categoryRefSchema = z.object({
  id: dbIdSchema,
  slug: z.string().min(1),
  name_pt: z.string().min(1),
  name_en: z.string().nullable(),
  name_es: z.string().nullable(),
});

export const subcategoryRefSchema = categoryRefSchema.extend({
  display_order: z.number().int(),
});

export const frameShapeEnum = z.enum(FRAME_SHAPES);

export const frameMaterialEnum = z.enum(FRAME_MATERIALS);

export const lensTypeEnum = z.enum(LENS_TYPES);

export const productStatusEnum = z.enum(PRODUCT_STATUSES);

export const productSortByEnum = z.enum(PRODUCT_SORT_OPTIONS);

export const productColorSchema = z.object({
  name: z.string().min(1),
  hex: hexColorSchema,
  slug: shortSlugSchema,
});

export const productImageSchema = z.object({
  url: z.string().min(1),
  alt: z.string().min(1),
  isPrimary: z.boolean(),
  order: z.number().int().min(0),
});

export const productVariantSchema = z.object({
  id: z.string().min(1),
  sku: z.string().min(1),
  color: productColorSchema,
  price: z.number().int().positive().optional(),
  compareAtPrice: z.number().int().positive().optional(),
  inStock: z.boolean(),
  stockQuantity: z.number().int().min(0),
  images: z.array(z.string().min(1)),
});

export const productRatingSchema = z.object({
  average: z.number().min(0).max(5),
  count: z.number().int().min(0),
});

export const productSeoSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  keywords: z.array(z.string().min(1)),
});

export const productSchema = z.object({
  id: z.string().min(1),
  slug: slugSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  shortDescription: z.string().min(1),
  price: z.number().int().positive(),
  compareAtPrice: z.number().int().positive().optional(),
  currency: z.literal("BRL"),

  category: categoryRefSchema,
  subcategories: z.array(subcategoryRefSchema),
  frameShape: frameShapeEnum,
  frameMaterial: frameMaterialEnum,
  lensType: lensTypeEnum,
  tags: z.array(z.string().min(1)),

  images: z.array(productImageSchema).min(1),
  variants: z.array(productVariantSchema),
  rating: productRatingSchema,
  seo: productSeoSchema,

  inStock: z.boolean(),
  stockQuantity: z.number().int().min(0),

  status: productStatusEnum,
  featured: z.boolean(),
  isNew: z.boolean(),
  isOnSale: z.boolean(),
  isOutlet: z.boolean(),
  outletReason: z.string().optional(),

  maxInstallments: z.number().int().min(1).max(12),

  uvProtection: z.boolean(),
  weight: z.number().positive().optional(),
  dimensions: z.string().optional(),
  includedAccessories: z.array(z.string().min(1)).optional(),
  videoUrl: httpUrlSchema.optional(),

  createdAt: isoDatetimeSchema,
  updatedAt: isoDatetimeSchema,
});

export const productFiltersSchema = z.object({
  category: z.string().optional(),
  frameShape: frameShapeEnum.optional(),
  frameMaterial: frameMaterialEnum.optional(),
  lensType: lensTypeEnum.optional(),
  color: z.string().optional(),
  minPrice: z.number().int().min(0).optional(),
  maxPrice: z.number().int().positive().optional(),
  inStock: z.boolean().optional(),
  isOnSale: z.boolean().optional(),
  isOutlet: z.boolean().optional(),
  isNew: z.boolean().optional(),
  featured: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
});
