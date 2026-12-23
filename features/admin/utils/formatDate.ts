/**
 * Util: formatDate — formatação consistente de datas em `pt-BR` no fuso de Brasília.
 *
 * Define explicitamente `America/Sao_Paulo` para evitar hydration mismatch entre SSR (UTC)
 * e navegadores de clientes no Brasil.
 *
 * Usado em: componentes administrativos de logs, equipe, pedidos e listas.
 */
const ADMIN_TIME_ZONE = "America/Sao_Paulo";

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: ADMIN_TIME_ZONE,
  });
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ADMIN_TIME_ZONE,
  });
}
