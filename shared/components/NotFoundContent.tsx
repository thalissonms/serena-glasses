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
import Logo from "@shared/components/layout/Logos/Logo";
import { SmartLink } from "@shared/components/SmartLink";

export function NotFoundContent() {
  const { t } = useTranslation("general");

  return (
    <div className="bg-grid relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-brand-light-surface-0 px-5 pt-28 pb-12 text-brand-black transition-colors md:min-h-screen md:px-6 md:py-20 dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <SmartLink
        href="/"
        aria-label={t("siteTitle")}
        className="group absolute top-6 left-1/2 z-10 -translate-x-1/2 cursor-pointer md:top-5"
      >
        <Logo className="h-auto w-32 text-brand-pink opacity-70 transition-opacity duration-300 group-hover:opacity-95 sm:w-46 dark:text-brand-pink-light" />
      </SmartLink>

      <div className="relative isolate flex w-full max-w-7xl flex-col items-center justify-center gap-5 sm:gap-7 md:flex-row md:justify-between md:gap-16 md:px-6 lg:gap-24 lg:px-12 xl:gap-32">
        <div className="relative flex shrink-0 items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/25 blur-[80px] sm:h-96 sm:w-96 md:h-128 md:w-128 md:blur-[100px] dark:bg-brand-purple/20"
          />
          <EyeglassesBroken className="relative z-10 h-auto w-52 text-brand-dark-surface-2 filter-[drop-shadow(2px_2px_0px_var(--brand-blue))_drop-shadow(2px_2px_0px_var(--brand-pink))] sm:w-64 md:w-104 lg:w-120 xl:w-132 dark:text-brand-purple dark:filter-[drop-shadow(2px_2px_0px_var(--brand-dark-surface-0))_drop-shadow(2px_2px_0px_var(--brand-pink))]" />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center md:items-start md:text-left">
          <div className="grid *:[grid-area:1/1]">
            <span className="font-jocham text-6xl leading-none text-brand-yellow text-shadow-[3px_3px_0px] text-shadow-brand-pink sm:text-8xl md:text-9xl">
              {t("notFound.code")}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none font-jocham text-6xl leading-none text-transparent [-webkit-text-stroke:2px_rgba(0,0,0,0.45)] [text-stroke:2px_rgba(0,0,0,0.45)] sm:text-8xl md:text-9xl"
            >
              {t("notFound.code")}
            </span>
          </div>

          <h1 className="mt-2 font-family-shrikhand text-3xl leading-[1.1] tracking-wide text-brand-purple text-shadow-[2.5px_2.5px_0px] text-shadow-brand-dark-surface-1 sm:mt-3 sm:text-5xl md:text-6xl dark:text-brand-white dark:text-shadow-brand-pink">
            {t("notFound.headline")}
          </h1>

          <p className="mt-3 max-w-xs font-poppins text-sm leading-relaxed font-semibold text-brand-black/75 sm:max-w-md sm:text-base md:mt-4 md:max-w-lg md:text-lg dark:text-brand-white/80">
            {t("notFound.subtext")}
          </p>

          <div className="mt-6 w-full max-w-xs md:hidden">
            <Y2KButton href="/" variant="primary" size="default" fullWidth>
              {t("notFound.backHome")}
            </Y2KButton>
          </div>
        </div>
      </div>
    </div>
  );
}
