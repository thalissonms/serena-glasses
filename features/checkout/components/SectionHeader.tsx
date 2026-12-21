/**
 * Component: SectionHeader — cabeçalho compacto de etapa com selo numérico Y2K.
 *
 * Exibe o número da etapa em sticker chanfrado amarelo/roxo ao lado do título em alto
 * contraste para uso dentro de Y2KPanelHeader no desktop e mobile.
 *
 * Usado em: módulos de identificação, endereço, pagamento, cupom, parcelas e revisão.
 */
interface SectionHeaderProps {
  step: number;
  title: string;
}

export function SectionHeader({ step, title }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/80 bg-brand-yellow font-mono text-xs font-black text-brand-black shadow-[2px_2px_0px] shadow-brand-black/40 dark:bg-brand-purple dark:text-brand-white">
        {step}
      </span>
      <h2 className="truncate font-poppins text-sm font-black tracking-wider text-brand-black uppercase sm:text-base">
        {title}
      </h2>
    </div>
  );
}
