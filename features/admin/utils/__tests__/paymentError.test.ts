/**
 * Test: paymentError — valida fallback de registros legados e parsing estruturado do MP.
 *
 * Evita exibição literal de "[object Object]" no painel admin de pedidos e integrações.
 *
 * Usado em: suíte Vitest de utilitários do admin.
 */
import { describe, expect, it } from "vitest";
import { LEGACY_PAYMENT_ERROR_FALLBACK, parsePaymentError } from "../paymentError";

describe("parsePaymentError", () => {
  it("replaces literal [object Object] in object message or string with friendly fallback", () => {
    expect(parsePaymentError({ message: "[object Object]" })?.message).toBe(
      LEGACY_PAYMENT_ERROR_FALLBACK,
    );
    expect(parsePaymentError("[object Object]")?.message).toBe(
      LEGACY_PAYMENT_ERROR_FALLBACK,
    );
  });

  it("maps known Mercado Pago status_detail codes and preserves structured fields", () => {
    const parsed = parsePaymentError({
      status_detail: "cc_rejected_insufficient_amount",
      mp_status: "rejected",
      code: "400",
      message: "Insufficient amount",
    });

    expect(parsed?.statusDetailLabel).toBe("Saldo ou limite insuficiente");
    expect(parsed?.mpStatus).toBe("rejected");
    expect(parsed?.code).toBe("400");
    expect(parsed?.message).toBe("Insufficient amount");
  });

  it("returns null for empty or nullish errors", () => {
    expect(parsePaymentError(null)).toBeNull();
    expect(parsePaymentError(undefined)).toBeNull();
    expect(parsePaymentError("   ")).toBeNull();
    expect(parsePaymentError({})).toBeNull();
  });
});
