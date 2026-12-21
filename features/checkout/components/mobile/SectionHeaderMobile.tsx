"use client";
/**
 * Component: SectionHeaderMobile — conteúdo de cabeçalho mobile com selo Y2K e subtítulo.
 *
 * Exibe número da etapa em sticker chanfrado, ícone Sparkles, título e subtítulo de alto
 * contraste para composição dentro de Y2KPanelHeader mobile.
 *
 * Usado em: AddressModuleMobile.
 */
import { SparklesIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";

interface SectionHeaderProps {
  step: number;
  title: string;
}

export function SectionHeaderMobile({ step, title }: SectionHeaderProps) {
  const { t } = useTranslation("checkout");

  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/80 bg-brand-yellow font-mono text-xs font-black text-brand-black shadow-[1px_1px_0px] shadow-brand-black/40 dark:bg-brand-purple dark:text-brand-white">
        {step}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-brand-black" aria-hidden="true" />
          <h2 className="truncate font-poppins text-sm font-black tracking-wider text-brand-black uppercase">
            {title}
          </h2>
        </div>
        <p className="mt-0.5 font-inter text-xs leading-snug font-medium text-brand-black/80">
          {t("address.mobileSubtitle")}
        </p>
      </div>
    </div>
  );
}
