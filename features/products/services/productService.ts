/**
 * Service: productService — consulta pública de produtos e busca no catálogo.
 *
 * Enriquecimento com reserva de estoque por variante via order_items ativos, incluindo busca por IDs.
 *
 * Usado em: páginas do catálogo, /search, /products/[slug] e /api/wishlist.
 */
import { STOCK_RESERVING_STATUSES } from "@features/orders/consts/orders.const";
import {
  type DbProduct,
  mapDbProductToDomain,
} from "@features/products/services/productMappers";
import type { Product } from "@features/products/types/product.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const PRODUCT_SELECT = `
  *,
  categories ( id, slug, name_pt, name_en, name_es ),
  product_subcategories ( subcategories ( id, slug, name_pt, name_en, name_es, display_order ) ),
  product_variants(*),
  product_images(*)
`;

async function loadReservedByVariant(variantIds: string[]): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (variantIds.length === 0) return map;

  const { data } = await getSupabaseServer()
    .from("order_items")
    .select("variant_id, quantity, orders!inner(status)")
    .in("variant_id", variantIds)
    .in("orders.status", [...STOCK_RESERVING_STATUSES]);

  for (const row of (data ?? []) as { variant_id: string; quantity: number }[]) {
    map.set(row.variant_id, (map.get(row.variant_id) ?? 0) + (row.quantity ?? 0));
  }
  return map;
}

async function enrichWithStock(products: DbProduct[]): Promise<Product[]> {
  const variantIds = products.flatMap((p) => p.product_variants.map((v) => v.id));
  const reservedByVariant = await loadReservedByVariant(variantIds);
  return products.map((p) => mapDbProductToDomain(p, reservedByVariant));
}

function sanitizeIlike(s: string): string {
  return s
    .trim()
    .slice(0, 100)
    .replace(/[%_\\]/g, "\\$&")
    .replace(/[,()*."']/g, " ")
    .trim();
}

export async function searchProducts(params: {
  q: string;
  subcategory?: string | null;
  shape?: string | null;
  color?: string | null;
}): Promise<Product[]> {
  const safe = sanitizeIlike(params.q);
  if (!safe && !params.subcategory && !params.shape && !params.color) {
    return [];
  }

  let query = getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .limit(params.subcategory || params.color ? 120 : 40);

  if (safe) {
    query = query.or(`name.ilike.%${safe}%,short_description.ilike.%${safe}%,description.ilike.%${safe}%`);
  }
  if (params.shape) query = query.eq("frame_shape", params.shape);

  const { data, error } = await query;
  if (error || !data) return [];

  let results = data as DbProduct[];
  if (params.subcategory) {
    const sub = params.subcategory;
    results = results.filter((p) =>
      (p.product_subcategories ?? []).some((ps) => {
        const s = Array.isArray(ps.subcategories) ? ps.subcategories[0] : ps.subcategories;
        return s?.slug === sub;
      }),
    );
  }
  if (params.color) {
    const col = params.color.toLowerCase();
    results = results.filter((p) => p.product_variants.some((v) => v.color_name.toLowerCase() === col));
  }

  return enrichWithStock(results);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("active", true)
    .single();

  if (error || !data) return null;
  const enriched = await enrichWithStock([data as DbProduct]);
  return enriched[0] ?? null;
}

export async function getAllProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("featured", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}

export async function getNewProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("is_new", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}

export async function getPromotionProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("is_outlet", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}

export async function getSaleProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("is_sale", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];

  const { data, error } = await getSupabaseServer()
    .from("products")
    .select(PRODUCT_SELECT)
    .in("id", ids)
    .eq("active", true);

  if (error || !data) return [];
  return enrichWithStock(data as DbProduct[]);
}
