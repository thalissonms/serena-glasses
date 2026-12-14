/**
 * Types: homeStory — contrato discriminado de stories ativos na home e linha crua do banco.
 *
 * Separa variantes product e manual para estreitamento seguro em componentes.
 *
 * Usado em: homeStoriesPublic.service, StoryViewerModal, StoryMedia, StoryActionBar.
 */

interface HomeStoryBase {
  id: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  posterUrl?: string;
  ctaUrl: string;
  ctaLabel: string;
  title: string;
  subtitle?: string;
  avatarKind: "icon" | "label";
  avatarIconName?: string;
  avatarLabel?: string;
}

export interface ProductHomeStory extends HomeStoryBase {
  kind: "product";
  productId: string;
  productSlug: string;
  productName: string;
  productShortDescription?: string;
  productInStock: boolean;
}

export interface ManualHomeStory extends HomeStoryBase {
  kind: "manual";
}

export type HomeStory = ProductHomeStory | ManualHomeStory;

export interface HomeStoryRow {
  id: string;
  kind: "product" | "manual";
  product_id: string | null;
  media_type: "image" | "video" | null;
  media_url: string | null;
  cta_url: string | null;
  cta_label_pt: string | null;
  cta_label_en: string | null;
  cta_label_es: string | null;
  title_pt: string | null;
  title_en: string | null;
  title_es: string | null;
  subtitle_pt: string | null;
  subtitle_en: string | null;
  subtitle_es: string | null;
  avatar_label: string | null;
  display_order: number;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}
