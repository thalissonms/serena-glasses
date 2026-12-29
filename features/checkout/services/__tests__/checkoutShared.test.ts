/**
 * Test: checkoutShared — valida URL de webhook Mercado Pago e serialização segura de erros.
 *
 * Garante omissão de notification_url em hosts locais/HTTP e elimina strings "[object Object]".
 *
 * Usado em: suíte Vitest de checkout.
 */
import { afterEach, describe, expect, it } from "vitest";
import { getNotificationUrl, serializeMpError } from "../checkoutShared";

const ORIGINAL_BASE = process.env.NEXT_PUBLIC_BASE_URL;
const ORIGINAL_VERCEL = process.env.VERCEL_URL;

afterEach(() => {
  if (ORIGINAL_BASE === undefined) delete process.env.NEXT_PUBLIC_BASE_URL;
  else process.env.NEXT_PUBLIC_BASE_URL = ORIGINAL_BASE;
  if (ORIGINAL_VERCEL === undefined) delete process.env.VERCEL_URL;
  else process.env.VERCEL_URL = ORIGINAL_VERCEL;
});

describe("getNotificationUrl", () => {
  it("returns undefined for localhost, loopback, .local, empty, http, and invalid URLs", () => {
    delete process.env.VERCEL_URL;

    const invalidCases = [
      "",
      "http://localhost:3000",
      "https://localhost:3000",
      "http://127.0.0.1:3000",
      "https://127.0.0.1",
      "https://0.0.0.0",
      "https://[::1]:3000",
      "https://serena.local",
      "http://serenaglasses.com.br",
      "not a valid url",
    ];

    for (const value of invalidCases) {
      process.env.NEXT_PUBLIC_BASE_URL = value;
      expect(getNotificationUrl()).toBeUndefined();
    }
  });

  it("returns webhook endpoint for public HTTPS origin", () => {
    delete process.env.VERCEL_URL;
    process.env.NEXT_PUBLIC_BASE_URL = "https://serenaglasses.com.br/";
    expect(getNotificationUrl()).toBe("https://serenaglasses.com.br/api/webhooks/mercadopago");
  });

  it("supports VERCEL_URL without protocol when public HTTPS", () => {
    delete process.env.NEXT_PUBLIC_BASE_URL;
    process.env.VERCEL_URL = "serena-glasses.vercel.app";
    expect(getNotificationUrl()).toBe("https://serena-glasses.vercel.app/api/webhooks/mercadopago");
  });
});

describe("serializeMpError", () => {
  it("formats plain Mercado Pago SDK error objects including cause", () => {
    const sdkErr = {
      message: "notification_url attribute must be url valid",
      error: "bad_request",
      status: 400,
      cause: [{ code: 4031, description: "Invalid notification_url" }],
    };
    const result = serializeMpError(sdkErr);
    expect(result.message).toContain("notification_url attribute must be url valid");
    expect(result.message).toContain("Invalid notification_url");
    expect(result.message).not.toBe("[object Object]");
    expect(result.code).toBe("4031");
  });

  it("handles Error instances and redacts sensitive tokens", () => {
    const err = new Error("Failed with Bearer secret-token-123");
    const result = serializeMpError(err);
    expect(result.message).toContain("[REDACTED]");
    expect(result.message).not.toContain("secret-token-123");
  });

  it("never returns literal [object Object] for strings or unknown values", () => {
    expect(serializeMpError("[object Object]").message).not.toBe("[object Object]");
    expect(serializeMpError({}).message).not.toBe("[object Object]");
    expect(serializeMpError(null).message).not.toBe("[object Object]");
  });
});
