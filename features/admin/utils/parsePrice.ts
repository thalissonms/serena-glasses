/**
 * Util: parsePrice — converte string monetária PT-BR para inteiro em centavos com validação estrita.
 *
 * Trata separadores de milhar (ex.: "1.299,90" → 129990) e rejeita sufixos ou formatos ambíguos.
 *
 * Usado em: productCreate.mapper, productDetails.mapper, schemas de produto e cupom.
 */
const STRICT_DECIMAL_REGEX = /^\d+(?:\.\d{1,2})?$/;
const STRICT_BR_THOUSANDS_REGEX = /^\d{1,3}(?:\.\d{3})+,\d{1,2}$/;

function normalizeBrlPriceString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes(",")) {
    if (trimmed.includes(".") && !STRICT_BR_THOUSANDS_REGEX.test(trimmed)) {
      return null;
    }
    const normalized = trimmed.replace(/\./g, "").replace(",", ".");
    return STRICT_DECIMAL_REGEX.test(normalized) ? normalized : null;
  }

  return STRICT_DECIMAL_REGEX.test(trimmed) ? trimmed : null;
}

export function parsePrice(v: string): number {
  const normalized = normalizeBrlPriceString(v);
  if (!normalized) return Number.NaN;
  return Math.round(Number(normalized) * 100);
}

export function isValidBrlPrice(v: string, allowZero = false): boolean {
  const cents = parsePrice(v);
  if (!Number.isFinite(cents)) return false;
  return allowZero ? cents >= 0 : cents > 0;
}
