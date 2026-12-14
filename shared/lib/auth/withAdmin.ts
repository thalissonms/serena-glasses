/**
 * Wrapper HOC para route handlers de `/api/admin/**`.
 * Valida sessão administrativa via cookies e verifica correspondência Origin/Host em mutações.
 */
import { NextRequest, NextResponse } from "next/server";
import { getAdminFromCookies, type AdminUser } from "./admin";

type AdminHandler<T extends Record<string, string> = Record<string, string>> = (
  req: NextRequest,
  context: { params: Promise<T>; admin: AdminUser },
) => Promise<NextResponse>;

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function isSameOriginMutation(req: NextRequest): boolean {
  if (!MUTATING_METHODS.has(req.method)) return true;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const rawHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const host = rawHost?.split(",")[0]?.trim();
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function withAdmin<T extends Record<string, string> = Record<string, string>>(
  handler: AdminHandler<T>,
) {
  return async (req: NextRequest, context: { params: Promise<T> }) => {
    if (!isSameOriginMutation(req)) {
      return NextResponse.json({ error: "Origem inválida" }, { status: 403 });
    }
    const admin = await getAdminFromCookies();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return handler(req, { ...context, admin });
  };
}
