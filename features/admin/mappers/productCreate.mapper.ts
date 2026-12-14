/**
 * Mapper: productCreate — converte dados do formulário de criação em payloads tipados POST e PATCH.
 *
 * Elimina Record<string, unknown> produzindo ProductCreateInput e ProductPatchInput estritos.
 *
 * Usado em: useProductCreate, productCreate.service.
 */
import {
  FRAME_MATERIALS,
  FRAME_SHAPES,
  LENS_TYPES,
  type ProductPatchInput,
} from "@features/admin/schemas/product/payload/productEdit.schema";
import type { ProductCreateInput } from "@features/admin/schemas/product/payload/productCreate.schema";
import type { ProductCreateFormData } from "@features/admin/types/product/productCreateFormData.types";
import { parsePrice } from "@features/admin/utils/parsePrice";

export interface MappedCreatePayload {
  postPayload: ProductCreateInput;
  patchPayload: ProductPatchInput;
}

function parseEnumOrUndefined<T extends readonly string[]>(
  value: string | undefined,
  allowed: T,
): T[number] | undefined {
  if (!value) return undefined;
  return (allowed as readonly string[]).includes(value) ? (value as T[number]) : undefined;
}

export function mapProductCreateFormDataToPayload(
  data: ProductCreateFormData,
): MappedCreatePayload {
  const priceInt = parsePrice(data.price);
  const weightInt = parseInt(data.weight, 10);

  const postPayload: ProductCreateInput = {
    name: data.name,
    slug: data.slug,
    price: priceInt,
    weight: weightInt,
    ...(data.category_id ? { category_id: data.category_id } : {}),
  };

  const patchPayload: ProductPatchInput = {};

  if (data.compare_at_price) {
    const compareInt = parsePrice(data.compare_at_price);
    if (Number.isFinite(compareInt) && compareInt > 0) {
      patchPayload.compare_at_price = compareInt;
    }
  }
  if (data.description) patchPayload.description = data.description;
  if (data.short_description) patchPayload.short_description = data.short_description;

  if (data.max_installments && data.max_installments !== "1") {
    const parsedInstallments = parseInt(data.max_installments, 10);
    if (!Number.isNaN(parsedInstallments)) {
      patchPayload.max_installments = parsedInstallments;
    }
  }

  if (data.featured) patchPayload.featured = true;
  if (data.is_new) patchPayload.is_new = true;
  if (data.is_sale) patchPayload.is_sale = true;
  if (data.is_outlet) patchPayload.is_outlet = true;

  const frameShape = parseEnumOrUndefined(data.frame_shape, FRAME_SHAPES);
  if (frameShape) patchPayload.frame_shape = frameShape;

  const frameMaterial = parseEnumOrUndefined(data.frame_material, FRAME_MATERIALS);
  if (frameMaterial) patchPayload.frame_material = frameMaterial;

  const lensType = parseEnumOrUndefined(data.lens_type, LENS_TYPES);
  if (lensType) patchPayload.lens_type = lensType;

  if (data.seo_title) patchPayload.seo_title = data.seo_title;
  if (data.seo_description) patchPayload.seo_description = data.seo_description;

  return { postPayload, patchPayload };
}
