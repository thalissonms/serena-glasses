/**
 * Types: siteHighlight — banner promocional entre seções da vitrine pública.
 *
 * Tipagem canônica compartilhada entre o serviço público e componentes de destaque.
 *
 * Usado em: siteHighlightPublic.service, SiteHighlight, DynamicHomeSections.
 */

export interface SiteHighlightPublic {
  image_url_light: string | null;
  image_url_dark: string | null;
  position: number;
}

export type PublicSiteHighlight = SiteHighlightPublic;
