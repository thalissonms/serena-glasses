/**
 * Lib: maintenance — cache em memória (TTL 30s) da flag de modo manutenção para o proxy global.
 *
 * Consulta REST do Supabase via service_role sem depender de leitura anônima em `site_settings`.
 *
 * Usado em: src/proxy.ts, src/app/api/admin/site-settings/[key]/route.ts.
 */
const MAINTENANCE_TTL_MS = 30_000;
const REQUEST_TIMEOUT_MS = 1_500;

interface CacheEntry {
  value: boolean;
  expiresAt: number;
}

let cache: CacheEntry | null = null;
let pendingCheck: Promise<boolean> | null = null;

export function invalidateMaintenanceCache(): void {
  cache = null;
}

function isEnabledSettingPayload(raw: unknown): boolean {
  if (!Array.isArray(raw) || raw.length === 0) return false;
  const first = raw[0];
  if (!first || typeof first !== "object" || !("value" in first)) return false;
  const val = (first as { value: unknown }).value;
  return Boolean(val && typeof val === "object" && (val as { enabled?: unknown }).enabled === true);
}

async function fetchMaintenanceFlag(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return false;

  try {
    const res = await fetch(
      `${url}/rest/v1/site_settings?key=eq.maintenance&select=value&limit=1`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
    if (!res.ok) return false;
    const rows: unknown = await res.json();
    return isEnabledSettingPayload(rows);
  } catch {
    return false;
  }
}

export async function isMaintenanceEnabled(): Promise<boolean> {
  const now = Date.now();
  if (cache && now < cache.expiresAt) {
    return cache.value;
  }

  if (!pendingCheck) {
    pendingCheck = fetchMaintenanceFlag()
      .then((enabled) => {
        cache = { value: enabled, expiresAt: Date.now() + MAINTENANCE_TTL_MS };
        return enabled;
      })
      .finally(() => {
        pendingCheck = null;
      });
  }

  return pendingCheck;
}
