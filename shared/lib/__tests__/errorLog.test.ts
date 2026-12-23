/**
 * Test: errorLog — valida sanitização de PII/segredos e comportamento fire-and-forget.
 *
 * Garante redação de chaves sensíveis, tokens, CPFs, cartões, e-mails, proteção contra
 * referências circulares e ausência de exceção mesmo quando o Supabase falha.
 *
 * Usado em: suíte Vitest (`shared/lib/errorLog.ts`).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const fromMock = vi.fn(() => ({ insert: insertMock }));
const getSupabaseServerMock = vi.fn(() => ({ from: fromMock }));

vi.mock("@shared/lib/supabase/server", () => ({
  getSupabaseServer: () => getSupabaseServerMock(),
}));

import { logSystemError, sanitizeErrorText, sanitizeErrorValue } from "@shared/lib/errorLog";

describe("errorLog sanitization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    insertMock.mockResolvedValue({ error: null });
    getSupabaseServerMock.mockImplementation(() => ({ from: fromMock }));
  });

  it("redacts sensitive object keys recursively", () => {
    const result = sanitizeErrorValue({
      orderId: "ord-123",
      cpf: "123.456.789-00",
      customer: {
        email: "cliente@exemplo.com",
        phone: "11999998888",
        nested: {
          authorization: "Bearer secret-jwt",
          api_key: "re_1234567890abcdef",
          cardNumber: "4111111111111111",
          cvv: "123",
          token: "abc",
          password: "pwd",
        },
      },
    }) as Record<string, unknown>;

    expect(result.orderId).toBe("ord-123");
    expect(result.cpf).toBe("[REDACTED]");
    const customer = result.customer as Record<string, unknown>;
    expect(customer.email).toBe("[REDACTED]");
    expect(customer.phone).toBe("[REDACTED]");
    const nested = customer.nested as Record<string, unknown>;
    expect(nested.authorization).toBe("[REDACTED]");
    expect(nested.api_key).toBe("[REDACTED]");
    expect(nested.cardNumber).toBe("[REDACTED]");
    expect(nested.cvv).toBe("[REDACTED]");
    expect(nested.token).toBe("[REDACTED]");
    expect(nested.password).toBe("[REDACTED]");
  });

  it("scrubs secrets, emails, cpfs and cards inside free text", () => {
    const raw =
      "Bearer abc.def.ghi email=maria@serena.com cpf=123.456.789-01 rawCpf=98765432100 card=4111 1111 1111 1111 key=re_abcdef123456";
    const scrubbed = sanitizeErrorText(raw);

    expect(scrubbed).not.toContain("abc.def.ghi");
    expect(scrubbed).not.toContain("maria@serena.com");
    expect(scrubbed).not.toContain("123.456.789-01");
    expect(scrubbed).not.toContain("98765432100");
    expect(scrubbed).not.toContain("4111 1111 1111 1111");
    expect(scrubbed).not.toContain("re_abcdef123456");
    expect(scrubbed).toContain("[REDACTED]");
  });

  it("handles circular references and truncates oversized strings", () => {
    const obj: Record<string, unknown> = { ok: true, huge: "x".repeat(600) };
    obj.self = obj;

    const sanitized = sanitizeErrorValue(obj) as Record<string, unknown>;
    expect(sanitized.ok).toBe(true);
    expect(sanitized.self).toBe("[CIRCULAR]");
    expect(String(sanitized.huge)).toContain("[TRUNCATED]");
  });

  it("inserts sanitized payload into error_logs", async () => {
    await logSystemError({
      source: "webhook/mercadopago",
      severity: "critical",
      message: "Falha para cliente@loja.com token APP_USR-1234567890",
      context: { orderId: "uuid-1", email: "cliente@loja.com" },
    });

    expect(fromMock).toHaveBeenCalledWith("error_logs");
    expect(insertMock).toHaveBeenCalledTimes(1);
    const inserted = insertMock.mock.calls[0][0] as {
      event_type: string;
      error_message: string;
      payload: { source: string; severity: string; context: Record<string, unknown> };
    };
    expect(inserted.event_type).toBe("webhook_error");
    expect(inserted.error_message).not.toContain("cliente@loja.com");
    expect(inserted.error_message).not.toContain("APP_USR-1234567890");
    expect(inserted.payload.context.orderId).toBe("uuid-1");
    expect(inserted.payload.context.email).toBe("[REDACTED]");
  });

  it("never throws when Supabase insert or client initialization fails", async () => {
    getSupabaseServerMock.mockImplementation(() => {
      throw new Error("missing env");
    });

    await expect(
      logSystemError({
        source: "email/resend/confirmation",
        message: "Resend error",
      }),
    ).resolves.toBeUndefined();
  });
});
