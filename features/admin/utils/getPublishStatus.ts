/**
 * Util: getPublishStatus — calcula status editorial de banners e stories agendados.
 *
 * Avalia flag active e janela starts_at/ends_at retornando live, scheduled, expired ou inactive.
 *
 * Usado em: BannersListClient, StoriesListClient.
 */
import type { PublishStatus, PublishableEntity } from "@features/admin/types/shared/publishStatus.types";

export function getPublishStatus(entity: PublishableEntity): PublishStatus {
  const now = Date.now();
  if (!entity.active) return "inactive";
  if (entity.ends_at && new Date(entity.ends_at).getTime() < now) return "expired";
  if (entity.starts_at && new Date(entity.starts_at).getTime() > now) return "scheduled";
  return "live";
}
