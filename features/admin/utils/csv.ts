/**
 * Util: csv — serialização RFC 4180 com BOM UTF-8 e proteção contra CSV formula injection.
 *
 * Prefixa células iniciadas por caracteres de fórmula com apóstrofo antes de aplicar quoting.
 *
 * Usado em: src/app/api/admin/orders/export/route.ts.
 */
const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function neutralizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  if (raw.length === 0) return "";
  const isFormulaRisk =
    FORMULA_PREFIX_REGEX.test(raw) || FORMULA_PREFIX_REGEX.test(raw.trimStart());
  const safe = isFormulaRisk ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildCsvDocument(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map((header) => neutralizeCsvCell(header)).join(",");
  const dataLines = rows.map((row) => row.map((cell) => neutralizeCsvCell(cell)).join(","));
  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}
