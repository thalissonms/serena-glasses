/**
 * Component: SectionHeader — cabeçalho compacto de etapa com selo numérico Y2K.
 *
 * Exibe o número da etapa em sticker chanfrado amarelo/roxo ao lado do título quadrado
 * monospace de alto contraste para uso dentro de Y2KPanelHeader no desktop e mobile.
 *
 * Usado em: módulos de identificação, endereço, pagamento, cupom, parcelas e revisão.
 */
import clsx from "clsx";
import { Y2K_PANEL_TITLE_CLASS } from "@shared/components/ui/Y2KPanel";

interface SectionHeaderProps {
  step: number;
  title: string;
}

export function SectionHeader({ step, title }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/80 bg-brand-yellow font-mono text-sm font-black text-brand-black shadow-[2px_2px_0px] shadow-brand-black/40 dark:bg-brand-purple dark:text-brand-white">
        {step}
      </span>
      <h2 className={clsx("truncate", Y2K_PANEL_TITLE_CLASS)}>
        {title}
      </h2>
    </div>
  );
}
