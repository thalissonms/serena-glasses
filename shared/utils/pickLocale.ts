/**
 * Util: pickLocale — seleciona texto localizado a partir de colunas *_pt, *_en e *_es.
 *
 * Suporta objetos com prefixos name, title, label ou message, com fallback para *_pt.
 *
 * Usado em: navegação, busca, banners, seções da home e página de manutenção.
 */
type LocaleNames = {
  name_pt: string;
  name_en?: string | null;
  name_es?: string | null;
};

type LocaleTitles = {
  title_pt: string;
  title_en?: string | null;
  title_es?: string | null;
};

type LocaleLabels = {
  label_pt: string;
  label_en?: string | null;
  label_es?: string | null;
};

type LocaleMessages = {
  message_pt: string;
  message_en?: string | null;
  message_es?: string | null;
};

export type LocalizableRecord =
  | LocaleNames
  | LocaleTitles
  | LocaleLabels
  | LocaleMessages;

export function pickLocale(ref: LocalizableRecord, lang: string): string {
  const isEn = lang.startsWith("en");
  const isEs = lang.startsWith("es");

  if ("name_pt" in ref) {
    if (isEn && ref.name_en) return ref.name_en;
    if (isEs && ref.name_es) return ref.name_es;
    return ref.name_pt;
  }
  if ("title_pt" in ref) {
    if (isEn && ref.title_en) return ref.title_en;
    if (isEs && ref.title_es) return ref.title_es;
    return ref.title_pt;
  }
  if ("label_pt" in ref) {
    if (isEn && ref.label_en) return ref.label_en;
    if (isEs && ref.label_es) return ref.label_es;
    return ref.label_pt;
  }
  if (isEn && ref.message_en) return ref.message_en;
  if (isEs && ref.message_es) return ref.message_es;
  return ref.message_pt;
}
