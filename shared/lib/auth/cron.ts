/**
 * Helper de autenticação para endpoints `/api/cron/*`.
 * Valida o header `Authorization: Bearer <CRON_SECRET>` com comparação constant-time.
 * Fail-closed: bloqueia com HTTP 500 se `CRON_SECRET` não estiver configurado.
 */
import crypto from "node:crypto";
import { NextResponse } from "next/server";

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyCronRequest(req: Request): NextResponse | null {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  }

  const header = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const isValid = crypto.timingSafeEqual(sha256(header), sha256(expected));

  if (!isValid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
