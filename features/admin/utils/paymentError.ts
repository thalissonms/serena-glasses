/**
 * Util: paymentError — normaliza JSONB `orders.payment_error` em campos estruturados e legíveis.
 *
 * Evita despejar JSON bruto na interface e traduz códigos comuns do Mercado Pago para português.
 *
 * Usado em: features/admin/components/orders/OrderCustomerShippingCards.tsx.
 */
import type { Json } from "@shared/lib/supabase/database.types";

export interface StructuredPaymentError {
  statusDetail: string | null;
  statusDetailLabel: string | null;
  mpStatus: string | null;
  message: string | null;
  code: string | null;
  extraEntries: Array<{ key: string; value: string }>;
}

const MP_STATUS_DETAIL_LABELS: Record<string, string> = {
  cc_rejected_bad_filled_card_number: "Número do cartão inválido",
  cc_rejected_bad_filled_date: "Data de validade inválida",
  cc_rejected_bad_filled_other: "Dados do cartão incorretos",
  cc_rejected_bad_filled_security_code: "Código de segurança (CVV) inválido",
  cc_rejected_blacklist: "Cartão bloqueado pelo emissor",
  cc_rejected_call_for_authorize: "Autorização pendente junto ao banco emissor",
  cc_rejected_card_disabled: "Cartão desativado ou sem uso liberado",
  cc_rejected_card_error: "Não foi possível processar o cartão",
  cc_rejected_duplicated_payment: "Pagamento duplicado detectado",
  cc_rejected_high_risk: "Pagamento recusado por análise antifraude",
  cc_rejected_insufficient_amount: "Saldo ou limite insuficiente",
  cc_rejected_invalid_installments: "Parcelamento não permitido para este cartão",
  cc_rejected_max_attempts: "Limite de tentativas excedido no cartão",
  cc_rejected_other_reason: "Recusado pelo banco emissor sem motivo detalhado",
};

export const LEGACY_PAYMENT_ERROR_FALLBACK = "Erro do gateway não detalhado (registro legado)";

const KNOWN_KEYS = new Set(["status_detail", "mp_status", "message", "code"]);

function normalizeErrorMessage(text: string): string {
  const trimmed = text.trim();
  if (trimmed === "[object Object]") return LEGACY_PAYMENT_ERROR_FALLBACK;
  return trimmed.slice(0, 300);
}

function toDisplayString(value: Json | undefined): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value.slice(0, 240);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value).slice(0, 240);
  } catch {
    return "[valor não serializável]";
  }
}

export function parsePaymentError(error: Json | null | undefined): StructuredPaymentError | null {
  if (error === null || error === undefined) return null;

  if (typeof error === "string") {
    const trimmed = error.trim();
    if (!trimmed) return null;
    return {
      statusDetail: null,
      statusDetailLabel: null,
      mpStatus: null,
      message: normalizeErrorMessage(trimmed),
      code: null,
      extraEntries: [],
    };
  }

  if (Array.isArray(error) || typeof error !== "object") {
    return {
      statusDetail: null,
      statusDetailLabel: null,
      mpStatus: null,
      message: toDisplayString(error),
      code: null,
      extraEntries: [],
    };
  }

  const record = error as Record<string, Json | undefined>;
  const statusDetail =
    typeof record.status_detail === "string" && record.status_detail.trim()
      ? record.status_detail.trim()
      : null;
  const mpStatus =
    typeof record.mp_status === "string" && record.mp_status.trim()
      ? record.mp_status.trim()
      : null;
  const message =
    typeof record.message === "string" && record.message.trim()
      ? normalizeErrorMessage(record.message)
      : null;
  const code =
    typeof record.code === "string" || typeof record.code === "number"
      ? String(record.code)
      : null;

  const extraEntries = Object.entries(record)
    .filter(([key, val]) => !KNOWN_KEYS.has(key) && val !== undefined && val !== null)
    .slice(0, 6)
    .map(([key, val]) => ({ key, value: toDisplayString(val) }));

  if (!statusDetail && !mpStatus && !message && !code && extraEntries.length === 0) {
    return null;
  }

  return {
    statusDetail,
    statusDetailLabel: statusDetail ? (MP_STATUS_DETAIL_LABELS[statusDetail] ?? null) : null,
    mpStatus,
    message,
    code,
    extraEntries,
  };
}
