/**
 * Página: ManutencaoPage — tela pública de manutenção no visual Y2K da vitrine.
 *
 * Server Component que lê a configuração `maintenance` em site_settings e exibe mensagem
 * e previsão de retorno dentro de um painel chanfrado com o logo da marca.
 *
 * Usado em: rota /manutencao.
 */
import { getSetting } from "@features/admin/services/siteSettings.service";
import i18n from "@i18n/i18n";
import Logo from "@shared/components/layout/Logos/Logo";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

export const dynamic = "force-dynamic";

export default async function ManutencaoPage() {
  const cfg = await getSetting("maintenance").catch(() => null);

  const message = cfg?.message_pt ?? i18n.t("general:maintenance.defaultMessage");
  const expectedReturn = cfg?.expected_return
    ? new Date(cfg.expected_return).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center bg-brand-light-surface-0 px-6 py-16 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white"
      style={{
        backgroundImage: "url('/backgrounds/bg-grid.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <Y2KPanel className="w-full max-w-md">
        <Y2KPanelHeader
          left={
            <span className="font-mono text-xs font-extrabold tracking-widest text-brand-black uppercase">
              {i18n.t("general:siteTitle")}
            </span>
          }
        />
        <div className="flex flex-col items-center gap-6 px-8 py-10 text-center">
          <Logo className="w-44 text-brand-pink dark:text-brand-pink-light" />

          <div className="flex flex-col gap-3">
            <h1 className="font-shrikhand text-4xl leading-tight text-brand-pink text-shadow-[2px_2px_0px] text-shadow-brand-dark-surface-1 [-webkit-text-stroke:1px_rgba(0,0,0,0.2)] dark:text-brand-white dark:[-webkit-text-stroke:1.25px_rgba(255,0,182,0.85)]">
              {i18n.t("general:maintenance.title")}
            </h1>

            <div className="flex items-center justify-center gap-2" aria-hidden="true">
              <div className="h-0.5 w-12 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
              <span className="text-lg text-brand-pink/70 dark:text-brand-pink-light/60">✦</span>
              <div className="h-0.5 w-12 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
            </div>

            <p className="font-poppins text-base font-medium text-brand-black/80 dark:text-brand-white/80">
              {message}
            </p>

            {expectedReturn && (
              <p className="rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 px-3 py-2 font-inter text-xs text-brand-black/75 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/60 dark:bg-brand-dark-surface-0 dark:text-brand-white/80">
                {i18n.t("general:maintenance.expectedReturn")} <strong>{expectedReturn}</strong>
              </p>
            )}
          </div>
        </div>
      </Y2KPanel>
    </div>
  );
}
