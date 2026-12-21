/**
 * Const: productSpecs — opções de select para atributos físicos da armação e lente.
 *
 * Deriva listas de forma, material e lente a partir dos enums do payload de edição.
 *
 * Usado em: ProductCreateForm, ProductDetailsTab.
 */
import {
  FRAME_MATERIALS,
  FRAME_SHAPES,
  LENS_TYPES,
} from "@features/admin/schemas/product/payload/productEdit.schema";

export const FRAME_SHAPE_OPTIONS = [
  { value: "", label: "Sem forma" },
  ...FRAME_SHAPES.map((s) => ({ value: s, label: s })),
];

export const FRAME_MATERIAL_OPTIONS = [
  { value: "", label: "Sem material" },
  ...FRAME_MATERIALS.map((s) => ({ value: s, label: s })),
];

export const LENS_TYPE_OPTIONS = [
  { value: "", label: "Sem tipo" },
  ...LENS_TYPES.map((s) => ({ value: s, label: s })),
];
