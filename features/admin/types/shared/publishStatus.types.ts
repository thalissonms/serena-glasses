/**
 * Types: publishStatus — estados editoriais e contrato de entidade agendável.
 *
 * Define os estados possíveis de publicação e campos de janela temporal.
 *
 * Usado em: publishStatus.const, getPublishStatus.
 */
export type PublishStatus = "live" | "scheduled" | "expired" | "inactive";

export interface PublishableEntity {
  active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}
