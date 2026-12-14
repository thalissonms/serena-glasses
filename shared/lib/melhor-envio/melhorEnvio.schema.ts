/**
 * Schema: melhorEnvio — validadores Zod v4 para tokens OAuth e webhooks do Melhor Envio.
 *
 * Previne uso de respostas inesperadas em runtime na integração logística.
 *
 * Usado em: shared/lib/melhor-envio/client, oauth/callback, webhooks/melhor-envio.
 */
import { z } from "zod";

export const meOAuthTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().positive(),
});

export type MeOAuthTokenResponse = z.infer<typeof meOAuthTokenResponseSchema>;

export const meTrackingEventSchema = z.object({
  description: z.string(),
  status: z.string(),
  date: z.string(),
  location: z.string().optional(),
});

export const meWebhookPayloadSchema = z.object({
  event: z.string().min(1),
  data: z.object({
    id: z.string().min(1),
    protocol: z.string().optional(),
    status: z.string().optional(),
    tracking: z.string().optional(),
    updated_at: z.string().optional(),
    events: z.array(meTrackingEventSchema).optional(),
  }),
});

export type MeWebhookPayload = z.infer<typeof meWebhookPayloadSchema>;
