/**
 * Mappers e tipos de banco para normalização de produtos, categorias e estoque disponível.
 */
import type {
  CategoryRef,
  Product,
  ProductColor,
  ProductImage,
  ProductVariant,
  SubcategoryRef,
} from "@features/products/types/product.types";

export interface DbVariant {
  id: string;
  color_name: string;
  color_hex: string;
  in_stock: boolean;
  stock_quantity: number;
}

export interface DbImage {
  url: string;
  alt: string | null;
  position: number;
  variant_id: string | null;
}

export interface DbCategoryRef {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string | null;
  name_es: string | null;
}

export type DbSubcategoryRef = DbCategoryRef & { display_order: number };

export interface DbProductSubcategoryJoin {
  subcategories: DbSubcategoryRef | DbSubcategoryRef[] | null;
}

export interface DbProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
  categories: DbCategoryRef | DbCategoryRef[] | null;
  product_subcategories: DbProductSubcategoryJoin[] | null;
  is_outlet: boolean;
  is_sale: boolean;
  is_new: boolean;
  active: boolean;
  featured: boolean;
  frame_shape: string | null;
  frame_material: string | null;
  lens_type: string | null;
  tags: string[] | null;
  uv_protection: boolean;
  weight: number | null;
  dimensions: string | null;
  included_accessories: string[] | null;
  rating_average: number;
  rating_count: number;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[] | null;
  max_installments: number;
  video_url: string | null;
  created_at: string;
  updated_at: string;
  product_variants: DbVariant[];
  product_images: DbImage[];
}

function toColorSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
}

function pickCategoryRef(raw: DbProduct["categories"], productSlug: string): CategoryRef {
  const cat = Array.isArray(raw) ? raw[0] : raw;
  if (!cat) throw new Error(`Product "${productSlug}" has no category join row.`);
  return { id: cat.id, slug: cat.slug, name_pt: cat.name_pt, name_en: cat.name_en, name_es: cat.name_es };
}

function mapSubcategories(rows: DbProductSubcategoryJoin[] | null): SubcategoryRef[] {
  if (!rows || rows.length === 0) return [];
  const subs: SubcategoryRef[] = [];
  for (const row of rows) {
    const sub = Array.isArray(row.subcategories) ? row.subcategories[0] : row.subcategories;
    if (!sub) continue;
    subs.push({
      id: sub.id,
      slug: sub.slug,
      name_pt: sub.name_pt,
      name_en: sub.name_en,
      name_es: sub.name_es,
      display_order: sub.display_order,
    });
  }
  return subs.sort((a, b) => a.display_order - b.display_order);
}

export function mapDbProductToDomain(p: DbProduct, reservedByVariant: Map<string, number>): Product {
  const images: ProductImage[] = [...p.product_images]
    .sort((a, b) => a.position - b.position)
    .map((img, i) => ({
      url: img.url,
      alt: img.alt ?? p.name,
      isPrimary: i === 0,
      order: img.position,
    }));

  const variants: ProductVariant[] = p.product_variants.map((v) => {
    const color: ProductColor = {
      name: v.color_name,
      hex: v.color_hex,
      slug: toColorSlug(v.color_name),
    };
    const variantImages = p.product_images.filter((img) => img.variant_id === v.id).map((img) => img.url);
    const reserved = reservedByVariant.get(v.id) ?? 0;
    const available = Math.max(0, v.stock_quantity - reserved);
    const sellable = v.in_stock && available > 0;

    return {
      id: v.id,
      sku: "",
      color,
      inStock: sellable,
      stockQuantity: available,
      images: variantImages.length > 0 ? variantImages : images.map((i) => i.url),
    };
  });

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description ?? "",
    shortDescription: p.short_description ?? "",
    price: Math.round(p.price),
    compareAtPrice: p.compare_at_price ? Math.round(p.compare_at_price) : undefined,
    currency: "BRL",
    category: pickCategoryRef(p.categories, p.slug),
    subcategories: mapSubcategories(p.product_subcategories),
    frameShape: (p.frame_shape ?? "round") as Product["frameShape"],
    frameMaterial: (p.frame_material ?? "acetate") as Product["frameMaterial"],
    lensType: (p.lens_type ?? "solid") as Product["lensType"],
    tags: p.tags ?? [],
    images,
    variants,
    rating: { average: Number(p.rating_average), count: p.rating_count },
    seo: { title: p.seo_title ?? p.name, description: p.seo_description ?? "", keywords: p.seo_keywords ?? [] },
    inStock: variants.some((v) => v.inStock),
    stockQuantity: 0,
    status: p.active ? "active" : "archived",
    featured: p.featured,
    isNew: p.is_new,
    isOnSale: p.is_sale,
    isOutlet: p.is_outlet,
    maxInstallments: p.max_installments,
    uvProtection: p.uv_protection,
    weight: p.weight ?? undefined,
    dimensions: p.dimensions ?? undefined,
    includedAccessories: p.included_accessories ?? [],
    videoUrl: p.video_url ?? undefined,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  };
}
