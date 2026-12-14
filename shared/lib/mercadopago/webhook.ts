/**
 * Verificador criptográfico de assinatura HMAC-SHA256 dos webhooks do Mercado Pago.
 * Suporta `data.id` no query param ou JSON body e valida janela temporal anti-replay.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const MAX_SIGNATURE_AGE_MS = 15 * 60 * 1000;

export function verifyMpSignature(request: NextRequest, rawBody: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";

  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  if (!xSignature || !xRequestId) return false;

  const parts: Record<string, string> = {};
  for (const segment of xSignature.split(",")) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex > 0) {
      parts[segment.slice(0, eqIndex).trim()] = segment.slice(eqIndex + 1).trim();
    }
  }

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1 || !/^[0-9a-fA-F]{64}$/.test(v1)) return false;

  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum)) return false;
  const tsMs = tsNum < 1e12 ? tsNum * 1000 : tsNum;
  if (Math.abs(Date.now() - tsMs) > MAX_SIGNATURE_AGE_MS) return false;

  let bodyDataId = "";
  if (rawBody) {
    try {
      const parsed = JSON.parse(rawBody) as { data?: { id?: string | number } };
      if (parsed?.data?.id != null) bodyDataId = String(parsed.data.id);
    } catch {
      return false;
    }
  }

  const queryDataId =
    request.nextUrl.searchParams.get("data.id") ?? request.nextUrl.searchParams.get("id");
  const dataId = queryDataId ?? bodyDataId;
  if (!dataId) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");

  try {
    const expectedBuf = Buffer.from(expected, "hex");
    const v1Buf = Buffer.from(v1, "hex");
    if (expectedBuf.length !== v1Buf.length) return false;
    return timingSafeEqual(expectedBuf, v1Buf);
  } catch {
    return false;
  }
}
