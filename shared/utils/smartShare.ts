/**
 * Compartilha link via Web Share API com fallback para cópia na área de transferência.
 */

import i18n from "@i18n/i18n";
import { y2kToast } from "@shared/lib/y2kToast";

export async function smartShare(url: string, title?: string) {
  const fullUrl =
    typeof window !== "undefined" && url.startsWith("/")
      ? `${window.location.origin}${url}`
      : url;

  if (navigator.share) {
    try {
      await navigator.share({ title: title || i18n.t("general:siteTitle"), url: fullUrl });
      return;
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        return;
      }
    }
  }

  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(fullUrl);
      y2kToast.success(i18n.t("general:share.linkCopied"));
    } catch {
      y2kToast.error(i18n.t("general:share.copyFailed"));
    }
  } else {
    y2kToast.error(i18n.t("general:share.copyFailed"));
  }
}
