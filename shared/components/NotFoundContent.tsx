"use client";
/**
 * Component: NotFoundContent — conteúdo visual Y2K da página 404 espelhando StorefrontLoader.
 *
 * Mantém o canvas .bg-grid, glow suave e sombras sólidas em duas camadas (2px/4px) sobre
 * EyeglassesBroken colorido por tema, com título grande bem-humorado e CTA para a vitrine.
 *
 * Usado em: src/app/not-found.tsx.
 */
import { useTranslation } from "react-i18next";
import { EyeglassesBroken } from "@shared/components/layout/svg/EyeglassesBroken.svg";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

export function NotFoundContent() {
  const { t } = useTranslation("general");

  return (
    <div className="bg-grid relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-brand-light-surface-0 px-6 py-16 text-center text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <div className="relative isolate flex max-w-2xl flex-col items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/20 blur-[110px] sm:h-108 sm:w-108 md:h-120 md:w-120 dark:bg-brand-purple/15"
        />

        <EyeglassesBroken className="relative z-10 h-auto w-56 text-brand-pink [filter:drop-shadow(2px_2px_0px_var(--brand-blue))_drop-shadow(2px_2px_0px_var(--brand-black))] sm:w-72 md:w-88 dark:text-brand-purple dark:[filter:drop-shadow(2px_2px_0px_var(--brand-dark-surface-0))_drop-shadow(2px_2px_0px_var(--brand-purple))]" />

        <div className="relative z-10 -mt-2 grid *:[grid-area:1/1]">
          <span className="font-jocham text-7xl leading-none text-brand-yellow text-shadow-[3px_3px_0px] text-shadow-brand-pink sm:text-8xl md:text-9xl">
            {t("notFound.code")}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none font-jocham text-7xl leading-none text-transparent [-webkit-text-stroke:2px_rgba(0,0,0,0.45)] [text-stroke:2px_rgba(0,0,0,0.45)] sm:text-8xl md:text-9xl"
          >
            {t("notFound.code")}
          </span>
        </div>

        <h1 className="relative z-10 mt-3 font-family-shrikhand text-4xl leading-tight tracking-wide text-brand-pink text-shadow-[2.5px_2.5px_0px] text-shadow-brand-dark-surface-1 sm:text-5xl md:text-6xl dark:text-brand-white dark:text-shadow-brand-pink">
          {t("notFound.headline")}
        </h1>

        <p className="relative z-10 mt-4 max-w-md font-poppins text-base font-semibold text-brand-black/75 sm:text-lg dark:text-brand-white/80">
          {t("notFound.subtext")}
        </p>

        <div className="relative z-10 mt-8">
          <Y2KButton href="/" variant="primary" size="lg">
            {t("notFound.backHome")}
          </Y2KButton>
        </div>
      </div>
    </div>
  );
}
