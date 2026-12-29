/**
 * Lib: errorLog — registro fire-and-forget de falhas operacionais em `public.error_logs`.
 *
 * Sanitiza recursivamente mensagens, stacks e payloads removendo PII/segredos antes do insert
 * e nunca lança exceção para não interromper webhooks, e-mails ou rotas administrativas.
 *
 * Usado em: webhooks MP/ME, serviços de envio/e-mail e rotas operacionais do painel admin.
 */
import type { Json } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export type ErrorLogEventType =
  | "payment_error"
  | "webhook_error"
  | "shipping_error"
  | "email_error"
  | "auth_error"
  | "system"
  | (string & {});

export type ErrorLogSeverity = "info" | "warn" | "error" | "critical";

export interface LogSystemErrorInput {
  source: string;
  message?: string;
  error?: unknown;
  context?: Record<string, unknown>;
  severity?: ErrorLogSeverity;
  eventType?: ErrorLogEventType;
}

const REDACTED = "[REDACTED]";
const MAX_DEPTH = 6;
const MAX_KEYS = 40;
const MAX_ARRAY_ITEMS = 25;
const MAX_MESSAGE_LEN = 500;
const MAX_STRING_LEN = 400;
const MAX_STACK_LEN = 1000;
const MAX_PAYLOAD_BYTES = 8192;

const SENSITIVE_KEY_RE =
  /cpf|cnpj|card|cvv|security[_-]?code|pan|token|secret|password|authorization|x-signature|cookie|api[_-]?key|email|phone|celular|telefone|documento|document/i;

const AUTH_SCHEME_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi;
const API_KEY_PREFIX_RE =
  /\b(?:re_[A-Za-z0-9_]{8,}|sk_[A-Za-z0-9_]{8,}|pk_[A-Za-z0-9_]{8,}|sb_secret_[A-Za-z0-9_-]{8,}|APP_USR-[A-Za-z0-9_-]{8,}|TEST-[A-Za-z0-9_-]{8,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,})/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const BR_PHONE_RE = /(?:\+55\s?)?(?:\(\d{2}\)\s?|\b\d{2}\s)(?:9?\d{4}[-.\s]?\d{4})\b/g;
const CARD_SEQ_RE = /\b(?:\d[ -]*?){13,19}\b/g;
const CPF_FORMATTED_RE = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g;
const CPF_RAW_RE = /(?<![A-Za-z0-9-])\d{11}(?![A-Za-z0-9-])/g;
const KV_SECRET_RE =
  /(^|[?&"'\s,{])((?:token|access_token|refresh_token|secret|client_secret|api[_-]?key|apikey|cvv|security[_-]?code|password|code|phone|celular|telefone|cpf|cnpj|x-signature|documento|document)["']?\s*[=:]\s*["']?)([^&\s"',}\]]+)/gi;

function inferEventType(source: string): ErrorLogEventType {
  const normalized = source.toLowerCase();
  if (normalized.includes("webhook")) return "webhook_error";
  if (normalized.includes("shipment") || normalized.includes("melhor-envio") || normalized.includes("shipping")) {
    return "shipping_error";
  }
  if (normalized.includes("email") || normalized.includes("resend") || normalized.includes("review-request")) {
    return "email_error";
  }
  if (normalized.includes("payment") || normalized.includes("mercadopago") || normalized.includes("mp")) {
    return "payment_error";
  }
  if (normalized.includes("auth") || normalized.includes("admin")) return "auth_error";
  return "system";
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen)}...[TRUNCATED]`;
}

export function sanitizeErrorText(input: string, maxLen = MAX_STRING_LEN): string {
  const scrubbed = input
    .replace(AUTH_SCHEME_RE, "$1 [REDACTED]")
    .replace(API_KEY_PREFIX_RE, REDACTED)
    .replace(EMAIL_RE, REDACTED)
    .replace(BR_PHONE_RE, REDACTED)
    .replace(CARD_SEQ_RE, REDACTED)
    .replace(CPF_FORMATTED_RE, REDACTED)
    .replace(CPF_RAW_RE, REDACTED)
    .replace(KV_SECRET_RE, `$1$2${REDACTED}`);
  return truncateText(scrubbed, maxLen);
}

function sanitizeInternal(value: unknown, depth: number, seen: WeakSet<object>): Json {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
  if (typeof value === "string") return sanitizeErrorText(value, MAX_STRING_LEN);
  if (typeof value === "bigint") return value.toString();
  if (typeof value !== "object") return sanitizeErrorText(String(value), MAX_STRING_LEN);

  if (seen.has(value)) return "[CIRCULAR]";
  if (depth >= MAX_DEPTH) return "[TRUNCATED]";
  seen.add(value);

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "[INVALID_DATE]" : value.toISOString();
  }

  if (value instanceof Error) {
    const errObj: Record<string, Json> = {
      name: sanitizeErrorText(value.name || "Error", 80),
      message: sanitizeErrorText(value.message || "", MAX_MESSAGE_LEN),
    };
    const rawCode = (value as { code?: unknown }).code;
    if (typeof rawCode === "string" || typeof rawCode === "number") {
      errObj.code = sanitizeErrorText(String(rawCode), 60);
    }
    if (typeof value.stack === "string") {
      errObj.stack = sanitizeErrorText(value.stack, MAX_STACK_LEN);
    }
    return errObj;
  }

  if (Array.isArray(value)) {
    const slice = value.slice(0, MAX_ARRAY_ITEMS).map((item) => sanitizeInternal(item, depth + 1, seen));
    if (value.length > MAX_ARRAY_ITEMS) {
      slice.push(`[+${value.length - MAX_ARRAY_ITEMS} items truncated]`);
    }
    return slice;
  }

  const out: Record<string, Json> = {};
  const entries = Object.entries(value as Record<string, unknown>);
  for (let i = 0; i < Math.min(entries.length, MAX_KEYS); i++) {
    const [key, entryValue] = entries[i];
    if (SENSITIVE_KEY_RE.test(key)) {
      out[key] = REDACTED;
    } else {
      out[key] = sanitizeInternal(entryValue, depth + 1, seen);
    }
  }
  if (entries.length > MAX_KEYS) {
    out._truncatedKeys = entries.length - MAX_KEYS;
  }
  return out;
}

export function sanitizeErrorValue(value: unknown): Json {
  return sanitizeInternal(value, 0, new WeakSet<object>());
}

function buildPayload(input: LogSystemErrorInput, severity: ErrorLogSeverity): Record<string, Json> {
  const payload: Record<string, Json> = {
    source: sanitizeErrorText(input.source, 120),
    severity,
  };

  if (input.error !== undefined) {
    payload.error = sanitizeErrorValue(input.error);
  }
  if (input.context && Object.keys(input.context).length > 0) {
    payload.context = sanitizeErrorValue(input.context);
  }

  const serialized = JSON.stringify(payload);
  if (serialized.length <= MAX_PAYLOAD_BYTES) return payload;

  return {
    source: payload.source,
    severity,
    truncated: true,
    preview: serialized.slice(0, 2000),
  };
}

function resolveMessage(input: LogSystemErrorInput): string {
  if (input.message && input.message.trim().length > 0) {
    return sanitizeErrorText(input.message.trim(), MAX_MESSAGE_LEN);
  }
  if (input.error instanceof Error && input.error.message) {
    return sanitizeErrorText(input.error.message, MAX_MESSAGE_LEN);
  }
  if (typeof input.error === "string" && input.error.trim().length > 0) {
    return sanitizeErrorText(input.error.trim(), MAX_MESSAGE_LEN);
  }
  return sanitizeErrorText(`Erro em ${input.source}`, MAX_MESSAGE_LEN);
}

export async function logSystemError(input: LogSystemErrorInput): Promise<void> {
  try {
    const severity: ErrorLogSeverity = input.severity ?? "error";
    const eventType = input.eventType ?? inferEventType(input.source);
    const errorMessage = resolveMessage(input);
    const payload = buildPayload(input, severity);

    await getSupabaseServer().from("error_logs").insert({
      event_type: sanitizeErrorText(eventType, 80),
      error_message: errorMessage,
      payload,
    });
  } catch {
    return;
  }
}
