/**
 * Constants: tabs — definição das abas dos formulários de criação e edição de produto no admin.
 *
 * Tipagem estrita separada por fluxo usando CreateTabId e EditTabId.
 *
 * Usado em: ProductCreateForm, ProductEditClient.
 */
import type { CreateTabId, EditTabId } from "@features/admin/types/product/tabId.types";

export const TABS_EDIT: readonly { id: EditTabId; label: string }[] = [
  { id: "details", label: "Detalhes" },
  { id: "variants", label: "Variantes" },
  { id: "images", label: "Imagens" },
  { id: "video", label: "Vídeo" },
  { id: "seo", label: "SEO" },
];

export const TABS_CREATE: readonly { id: CreateTabId; label: string }[] = [
  { id: "details", label: "Detalhes" },
  { id: "texts", label: "Textos & SEO" },
  { id: "media", label: "Mídia" },
];
