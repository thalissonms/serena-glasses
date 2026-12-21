/**
 * Serviço público de stories ativos da home com validação real de estoque por variante e idioma.
 */
import { STOCK_RESERVING_STATUSES } from "@features/orders/consts/orders.const";
import type { HomeStory, HomeStoryRow } from "@features/home/types/homeStory.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

interface ProductVariantStock {
  id: string;
  in_stock: boolean;
  stock_quantity: number;
}

interface StoryProductRow {
  id: string;
  slug: string;
  name: string;
  short_description: string | null;
  video_url: string | null;
  active: boolean;
  product_images: { url: string; alt: string | null; position: number | null }[] | null;
  categories: { icon_name?: string | null } | { icon_name?: string | null }[] | null;
  product_variants: ProductVariantStock[] | null;
}

function resolveStory(
  row: HomeStoryRow,
  product: StoryProductRow | null,
  reservedByVariant: Map<string, number>,
  lang: string,
): HomeStory | null {
  const l = lang.startsWith("en") ? "en" : lang.startsWith("es") ? "es" : "pt";

  if (row.kind === "product") {
    if (!product) return null;
    const images = [...(product.product_images ?? [])].sort((a, b) => (a.position ?? 99) - (b.position ?? 99));
    const primary = images[0];
    const cat = Array.isArray(product.categories) ? product.categories[0] : product.categories;
    const hasStock =
      Boolean(product.active) &&
      (product.product_variants ?? []).some(
        (v) => v.in_stock && Math.max(0, v.stock_quantity - (reservedByVariant.get(v.id) ?? 0)) > 0,
      );

    return {
      id: row.id,
      kind: "product",
      mediaType: product.video_url ? "video" : "image",
      mediaUrl: product.video_url ?? primary?.url ?? "",
      posterUrl: primary?.url,
      ctaUrl: `/products/${product.slug}`,
      ctaLabel: l === "en" ? "View product" : l === "es" ? "Ver producto" : "Ver produto",
      title: product.name,
      subtitle: product.short_description ?? undefined,
      avatarKind: "icon",
      avatarIconName: cat?.icon_name ?? "Glasses",
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productShortDescription: product.short_description ?? undefined,
      productInStock: hasStock,
    };
  }

  if (row.kind === "manual") {
    if (!row.media_type || !row.media_url) return null;
    return {
      id: row.id,
      kind: "manual",
      mediaType: row.media_type,
      mediaUrl: row.media_url,
      ctaUrl: row.cta_url ?? "#",
      ctaLabel:
        l === "en" ? (row.cta_label_en ?? row.cta_label_pt ?? "See more")
        : l === "es" ? (row.cta_label_es ?? row.cta_label_pt ?? "Ver más")
        : (row.cta_label_pt ?? "Saiba mais"),
      title:
        l === "en" ? (row.title_en ?? row.title_pt ?? "")
        : l === "es" ? (row.title_es ?? row.title_pt ?? "")
        : (row.title_pt ?? ""),
      subtitle:
        l === "en" ? (row.subtitle_en ?? row.subtitle_pt ?? undefined)
        : l === "es" ? (row.subtitle_es ?? row.subtitle_pt ?? undefined)
        : (row.subtitle_pt ?? undefined),
      avatarKind: "label",
      avatarLabel: row.avatar_label ?? "NEW",
    };
  }

  return null;
}

export async function getPublicHomeStories(lang = "pt"): Promise<HomeStory[]> {
  const supabase = getSupabaseServer();
  const { data: allRows, error } = await supabase
    .from("home_stories")
    .select("*")
    .eq("active", true)
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);
  if (!allRows || allRows.length === 0) return [];

  const now = Date.now();
  const rows = (allRows as HomeStoryRow[]).filter((r) => {
    const startsOk = !r.starts_at || new Date(r.starts_at).getTime() <= now;
    const endsOk = !r.ends_at || new Date(r.ends_at).getTime() > now;
    return startsOk && endsOk;
  });
  if (rows.length === 0) return [];

  const productIds = rows
    .filter((r) => r.kind === "product")
    .map((r) => r.product_id)
    .filter((id): id is string => Boolean(id));
  const productMap = new Map<string, StoryProductRow>();
  const reservedByVariant = new Map<string, number>();

  if (productIds.length > 0) {
    const { data: products } = await supabase
      .from("products")
      .select(
        "id, slug, name, short_description, video_url, active, category_id, product_images(url, alt, position), categories(icon_name), product_variants(id, in_stock, stock_quantity)",
      )
      .in("id", productIds);

    const typedProducts = (products ?? []) as unknown as StoryProductRow[];
    for (const p of typedProducts) productMap.set(p.id, p);

    const variantIds = typedProducts.flatMap((p) => (p.product_variants ?? []).map((v) => v.id));
    if (variantIds.length > 0) {
      const { data: reservedRows } = await supabase
        .from("order_items")
        .select("variant_id, quantity, orders!inner(status)")
        .in("variant_id", variantIds)
        .in("orders.status", [...STOCK_RESERVING_STATUSES]);
      for (const r of (reservedRows ?? []) as { variant_id: string; quantity: number }[]) {
        reservedByVariant.set(r.variant_id, (reservedByVariant.get(r.variant_id) ?? 0) + (r.quantity ?? 0));
      }
    }
  }

  return rows
    .map((row) => resolveStory(row, row.product_id ? (productMap.get(row.product_id) ?? null) : null, reservedByVariant, lang))
    .filter((s): s is HomeStory => s !== null);
}
