/**
 * Endpoint `POST /api/checkout/shipping/quote` — calcula cotação de frete via Melhor Envio com cache.
 * Aplica regra de frete grátis (`site_settings.free_shipping`) após consulta de cache.
 */
import { NextRequest, NextResponse } from "next/server";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { shippingQuoteSchema } from "@features/checkout/schemas/shippingQuote.schema";
import { applyFreeShippingThreshold } from "@features/checkout/services/checkoutShared";
import { calculateShippingOptions, type VariantQuoteInput } from "@shared/lib/melhor-envio/shipping";
import type { ShippingQuoteOption } from "@shared/lib/melhor-envio/types";
import { redis } from "@shared/lib/ratelimit";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { lookupCep } from "@shared/lib/viacep";
import { slugifyCity } from "@shared/utils/slugifyCity";

const CACHE_TTL_S = 30 * 60;
const CACHE_TTL_MS = CACHE_TTL_S * 1000;

interface CachedQuote {
  options: ShippingQuoteOption[];
  subtotalCents: number;
}

const quoteCache = new Map<string, { data: CachedQuote; expiresAt: number }>();

function cacheKey(cep: string, items: { variantId: string; quantity: number }[]): string {
  const parts = [...items]
    .sort((a, b) => a.variantId.localeCompare(b.variantId))
    .map((i) => `${i.variantId}:${i.quantity}`)
    .join(",");
  return `sq:v2:${cep.replace(/\D/g, "")}|${parts}`;
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const parsed = shippingQuoteSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos", issues: parsed.error.issues }, { status: 400 });
  }

  const { cep, items } = parsed.data;
  const key = cacheKey(cep, items);

  let cachedQuote: CachedQuote | null = null;
  if (redis) {
    cachedQuote = await redis.get<CachedQuote>(key);
  } else {
    const memHit = quoteCache.get(key);
    if (memHit && Date.now() < memHit.expiresAt) {
      cachedQuote = memHit.data;
    }
  }

  if (cachedQuote) {
    const freeCfg = await getSetting("free_shipping").catch(() => null);
    return NextResponse.json({
      options: applyFreeShippingThreshold(cachedQuote.options, cachedQuote.subtotalCents, freeCfg),
    });
  }

  const { data: dbVariants, error: dbErr } = await getSupabaseServer()
    .from("product_variants")
    .select("id, products(price, weight)")
    .in("id", items.map((i) => i.variantId));

  if (dbErr || !dbVariants) {
    console.error("[shipping/quote] db error:", dbErr?.message);
    return NextResponse.json({ error: "Erro ao buscar produtos" }, { status: 500 });
  }

  const variantMap = new Map<string, { priceCents: number; weightG: number }>();
  for (const v of dbVariants) {
    const product = Array.isArray(v.products) ? v.products[0] : v.products;
    if (product && typeof product.price === "number" && typeof product.weight === "number") {
      variantMap.set(v.id, { priceCents: Math.round(product.price), weightG: product.weight });
    }
  }

  const resolvedVariants: VariantQuoteInput[] = [];
  for (const item of items) {
    const info = variantMap.get(item.variantId);
    if (!info) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
    resolvedVariants.push({ variantId: item.variantId, quantity: item.quantity, ...info });
  }

  const subtotalCents = resolvedVariants.reduce((sum, v) => sum + v.priceCents * v.quantity, 0);
  const [cepInfo, freeCfg] = await Promise.all([
    lookupCep(cep),
    getSetting("free_shipping").catch(() => null),
  ]);
  const citySlug = cepInfo ? slugifyCity(cepInfo.city, cepInfo.state) : undefined;

  try {
    const options = await calculateShippingOptions(cep, resolvedVariants, citySlug);
    const toCache: CachedQuote = { options, subtotalCents };

    if (redis) {
      await redis.set(key, toCache, { ex: CACHE_TTL_S });
    } else {
      const now = Date.now();
      for (const [k, v] of quoteCache) {
        if (now >= v.expiresAt) quoteCache.delete(k);
      }
      quoteCache.set(key, { data: toCache, expiresAt: now + CACHE_TTL_MS });
    }

    return NextResponse.json({
      options: applyFreeShippingThreshold(options, subtotalCents, freeCfg),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isAuthExpired = /refresh_token expired|refresh_token not found|token refresh failed/i.test(msg);
    console.error("[shipping/quote] ME error:", msg);
    return NextResponse.json(
      {
        error: "Erro ao calcular frete. Tente novamente.",
        ...(isAuthExpired ? { code: "ME_AUTH_EXPIRED" } : {}),
      },
      { status: 502 },
    );
  }
}
