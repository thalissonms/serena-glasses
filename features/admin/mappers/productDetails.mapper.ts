/**
 * Mapper: productDetails — converte dados RHF da aba de detalhes no payload ProductPatchInput.
 *
 * Narrowing seguro de enums e garantia de peso inteiro positivo compatível com o banco.
 *
 * Usado em: useProductUpdate.
 */
import {
  FRAME_MATERIALS,
  FRAME_SHAPES,
  LENS_TYPES,
  type ProductPatchInput,
} from "@features/admin/schemas/product/payload/productEdit.schema";
import type { ProductDetailsFormData } from "@features/admin/types/product/productDetailsFormData.types";
import { parsePrice } from "@features/admin/utils/parsePrice";

function parseEnumOrNull<T extends readonly string[]>(
  value: string | undefined,
  allowed: T,
): T[number] | null {
  if (!value) return null;
  return (allowed as readonly string[]).includes(value) ? (value as T[number]) : null;
}

export function mapProductDetailsPayload(data: ProductDetailsFormData): ProductPatchInput {
  const compareInt = data.compare_at_price ? parsePrice(data.compare_at_price) : null;
  const parsedWeight = parseInt(data.weight, 10);
  const payload: ProductPatchInput = {
    name: data.name,
    slug: data.slug,
    price: parsePrice(data.price),
    uv_protection: data.uv_protection,
    featured: data.featured,
    is_new: data.is_new,
    is_sale: data.is_sale,
    is_outlet: data.is_outlet,
    compare_at_price: compareInt && Number.isFinite(compareInt) && compareInt > 0 ? compareInt : null,
    weight: Number.isFinite(parsedWeight) && parsedWeight >= 1 ? parsedWeight : undefined,
    dimensions: data.dimensions || null,
    short_description: data.short_description || null,
    description: data.description || null,
    frame_shape: parseEnumOrNull(data.frame_shape, FRAME_SHAPES),
    frame_material: parseEnumOrNull(data.frame_material, FRAME_MATERIALS),
    lens_type: parseEnumOrNull(data.lens_type, LENS_TYPES),
    category_id: data.category_id || null,
  };

  if (data.subcategory_ids) {
    payload.subcategory_ids = data.subcategory_ids;
  }

  if (data.max_installments) {
    const parsedInstallments = parseInt(data.max_installments, 10);
    if (!Number.isNaN(parsedInstallments)) {
      payload.max_installments = parsedInstallments;
    }
  }

  return payload;
}
