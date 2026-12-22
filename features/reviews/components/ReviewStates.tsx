"use client";
/**
 * Component: ReviewStates — estados de confirmação e expiração do link de avaliação Y2K.
 *
 * Renderiza mensagens localizadas com CTA de retorno para a loja quando o feedback já foi
 * enviado ou o token expirou.
 *
 * Usado em: src/app/avaliar/[token]/page.tsx.
 */
import { useTranslation } from "react-i18next";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

export function ReviewSubmittedState({ name }: { name: string }) {
  const { t } = useTranslation("general");
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <div className="mb-3 font-jocham text-5xl text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink">
        ★
      </div>
      <h2 className="mb-2 font-poppins text-xl font-black text-brand-black uppercase dark:text-brand-white">
        {t("reviewPage.submitted.title", { name })}
      </h2>
      <p className="font-inter text-sm leading-relaxed text-brand-black/70 dark:text-brand-white/75">
        {t("reviewPage.submitted.desc")}
      </p>
      <p className="mt-4 mb-6 font-inter text-xs text-brand-black/55 dark:text-brand-white/60">
        {t("reviewPage.submitted.instagramHint")}{" "}
        <strong className="text-brand-pink dark:text-brand-pink-light">@serenaglasses</strong>
      </p>
      <Y2KButton href="/" variant="ghost" size="default">
        {t("actions.continueShopping")}
      </Y2KButton>
    </div>
  );
}

export function ReviewExpiredState() {
  const { t } = useTranslation("general");
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <h2 className="mb-2 font-poppins text-xl font-black text-brand-black uppercase dark:text-brand-white">
        {t("reviewPage.expired.title")}
      </h2>
      <p className="mb-6 font-inter text-sm leading-relaxed text-brand-black/70 dark:text-brand-white/75">
        {t("reviewPage.expired.desc")}{" "}
        <strong className="text-brand-pink dark:text-brand-pink-light">@serenaglasses</strong>.
      </p>
      <Y2KButton href="/" variant="ghost" size="default">
        {t("actions.continueShopping")}
      </Y2KButton>
    </div>
  );
}
