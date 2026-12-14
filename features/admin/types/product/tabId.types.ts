/**
 * Types: tabId — identificadores tipados das abas dos formulários de criação e edição de produto.
 *
 * Separa CreateTabId e EditTabId mantendo união TabId para compatibilidade.
 *
 * Usado em: tabs.const, ProductCreateForm, ProductEditClient.
 */

export type CreateTabId = "details" | "texts" | "media";

export type EditTabId = "details" | "variants" | "images" | "video" | "seo";

export type TabId = CreateTabId | EditTabId;
