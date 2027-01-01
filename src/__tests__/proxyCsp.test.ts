/**
 * @vitest-environment node
 * Test: proxyCsp — valida geração de CSP e propagação de nonce no proxy do Next.js 16.
 *
 * Garante que o header Content-Security-Policy seja enviado tanto na resposta quanto
 * nos headers encaminhados da requisição para que o App Router anexe o nonce nos chunks.
 *
 * Usado em: suíte de regressão Vitest (npm test / yarn test).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { buildCspHeader } from "@shared/lib/security/csp";

vi.mock("@shared/lib/maintenance", () => ({
  isMaintenanceEnabled: vi.fn().mockResolvedValue(false),
}));

vi.mock("@shared/lib/ratelimit", () => ({
  checkoutLimiter: null,
  couponLimiter: null,
  orderStatusLimiter: null,
  reviewSubmitLimiter: null,
  searchLimiter: null,
  shippingQuoteLimiter: null,
  trackLimiter: null,
  wishlistLimiter: null,
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("buildCspHeader", () => {
  it("usa nonce e strict-dynamic em produção", () => {
    const nonce = "test-nonce-123";
    const csp = buildCspHeader(nonce, true);

    expect(csp).toContain(`'nonce-${nonce}'`);
    expect(csp).toContain("'strict-dynamic'");
    expect(csp).toContain("upgrade-insecure-requests");
  });

  it("usa unsafe-eval e unsafe-inline sem strict-dynamic fora de produção", () => {
    const csp = buildCspHeader("dev-nonce", false);

    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("'unsafe-inline'");
    expect(csp).not.toContain("'strict-dynamic'");
  });
});

describe("proxy CSP header forwarding", () => {
  it("propaga Content-Security-Policy idêntico nos request e response headers em produção", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.resetModules();

    const { proxy } = await import("../proxy");
    const response = await proxy(new NextRequest("http://localhost:3000/"));

    const responseCsp = response.headers.get("Content-Security-Policy");
    const requestCsp = response.headers.get("x-middleware-request-content-security-policy");
    const requestNonce = response.headers.get("x-middleware-request-x-nonce");

    expect(responseCsp).toBeTruthy();
    expect(requestCsp).toBe(responseCsp);
    expect(requestNonce).toBeTruthy();
    expect(responseCsp).toContain("'strict-dynamic'");

    const scriptSrc = responseCsp
      ?.split(";")
      .map((directive) => directive.trim())
      .find((directive) => directive.startsWith("script-src "));

    expect(scriptSrc).toBeTruthy();
    expect(scriptSrc).toContain(`'nonce-${requestNonce}'`);
  });
});
