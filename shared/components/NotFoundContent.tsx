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
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import { EyeglassesBroken } from "@shared/components/layout/svg/EyeglassesBroken.svg";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

export function NotFoundContent() {
  const { t } = useTranslation("general");

  return (
    <div className="bg-grid relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-brand-light-surface-0 px-6 py-20 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-7 left-1/2 z-10 -translate-x-1/2"
      >
        <Sublogo className="h-auto w-14 text-brand-pink opacity-30 sm:w-16 dark:text-brand-pink-light dark:opacity-25" />
      </div>

      <div className="relative isolate flex w-full max-w-7xl flex-col items-center justify-center gap-8 md:flex-row md:justify-between md:gap-16 md:px-6 lg:gap-24 lg:px-12 xl:gap-32">
        <div className="relative flex shrink-0 items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-88 w-88 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/25 blur-[100px] sm:h-104 sm:w-104 md:h-128 md:w-128 dark:bg-brand-purple/20"
          />
          <EyeglassesBroken className="relative z-10 h-auto w-64 text-brand-pink [filter:drop-shadow(2px_2px_0px_var(--brand-blue))_drop-shadow(2px_2px_0px_var(--brand-black))] sm:w-80 md:w-104 lg:w-120 xl:w-132 dark:text-brand-purple dark:[filter:drop-shadow(2px_2px_0px_var(--brand-dark-surface-0))_drop-shadow(2px_2px_0px_var(--brand-purple))]" />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center md:items-start md:text-left">
          <div className="grid *:[grid-area:1/1]">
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

          <h1 className="mt-3 font-family-shrikhand text-4xl leading-tight tracking-wide text-brand-pink text-shadow-[2.5px_2.5px_0px] text-shadow-brand-dark-surface-1 sm:text-5xl md:text-6xl dark:text-brand-white dark:text-shadow-brand-pink">
            {t("notFound.headline")}
          </h1>

          <p className="mt-4 max-w-lg font-poppins text-base font-semibold text-brand-black/75 sm:text-lg dark:text-brand-white/80">
            {t("notFound.subtext")}
          </p>

          <div className="mt-8 w-full sm:w-auto">
            <Y2KButton
              href="/"
              variant="primary"
              size="lg"
              className="w-full px-10 py-4 text-base sm:w-auto sm:min-w-72"
            >
              {t("notFound.backHome")}
            </Y2KButton>
          </div>
        </div>
      </div>
    </div>
  );
}
