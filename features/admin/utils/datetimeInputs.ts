/**
 * Util: datetimeInputs — converte datas ISO UTC ↔ valor de `<input type="datetime-local">` no fuso local.
 *
 * Aplica offset do fuso horário local para evitar deslocamento de horas ao abrir formulários admin.
 *
 * Usado em: BannerFormClient, CouponFormClient, StoryEditForm, StoryKindForms, MaintenanceSection.
 */
export function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function toISO(local: string | null | undefined): string | undefined {
  if (!local) return undefined;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
