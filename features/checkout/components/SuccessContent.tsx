"use client";
/**
 * Component: SuccessContent — tela de confirmação de pedido concluído no tema Y2K.
 *
 * Apresenta título em camadas estilo PageTitle, número do pedido em sticker chanfrado e
 * atalhos para continuar comprando ou rastrear o envio.
 *
 * Usado em: rota /checkout/success.
 */
import { m } from "framer-motion";
import { CheckCircle, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

interface SuccessContentProps {
  orderNumber?: string;
}

export function SuccessContent({ orderNumber }: SuccessContentProps) {
  const { t } = useTranslation(["checkout", "general"]);

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center bg-brand-light-surface-0 px-4 py-20 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white"
      style={{
        backgroundImage: "url('/backgrounds/bg-grid.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <m.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-lg"
      >
        <Y2KPanel>
          <Y2KPanelHeader
            left={
              <span className="font-mono text-xs font-extrabold tracking-widest text-brand-black uppercase">
                {t("checkout.title")}
              </span>
            }
          />

          <div className="px-6 pt-6 pb-10 text-center sm:px-10">
            <m.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 12 }}
              className="mb-5 flex justify-center"
            >
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-brand-black/80 bg-brand-pink-light/60 shadow-[4px_4px_0px] shadow-brand-purple dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/80">
                <CheckCircle size={44} strokeWidth={2} className="text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
              </div>
            </m.div>

            <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
              <div className="mb-2 inline-grid *:[grid-area:1/1]">
                <h1 className="translate-x-0.5 font-jocham text-4xl leading-none text-brand-pink-light sm:text-5xl dark:text-brand-pink">
                  {t("success.title")}
                </h1>
                <span
                  aria-hidden="true"
                  className="font-jocham text-4xl leading-none text-brand-black text-shadow-[-1px_-1px_0px] text-shadow-brand-blue sm:text-5xl dark:text-brand-dark-surface-0 dark:text-shadow-brand-purple"
                >
                  {t("success.title")}
                </span>
                <span
                  aria-hidden="true"
                  className="translate-x-0.5 font-jocham text-4xl leading-none text-transparent [-webkit-text-stroke:1.25px_rgba(40,40,40,0.25)] [text-stroke:1.25px_rgba(40,40,40,0.25)] sm:text-5xl"
                >
                  {t("success.title")}
                </span>
              </div>

              <p className="mb-5 font-poppins text-sm font-bold tracking-widest text-brand-black/70 uppercase dark:text-brand-white/75">
                {t("success.subtitle")}
              </p>

              <div className="mb-6 flex items-center justify-center gap-2" aria-hidden="true">
                <div className="h-0.5 w-12 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
                <span className="text-lg text-brand-pink/70 dark:text-brand-pink-light/60">✦</span>
                <div className="h-0.5 w-12 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
              </div>

              {orderNumber && (
                <div className="mb-6 inline-block rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-6 py-4 shadow-[3px_3px_0px] shadow-brand-purple dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/80">
                  <p className="mb-1 font-mono text-[11px] font-bold tracking-widest text-brand-black/60 uppercase dark:text-brand-pink-light">
                    {t("success.orderLabel")}
                  </p>
                  <p className="font-mono text-lg font-black tracking-wider text-brand-black dark:text-brand-white">
                    #{orderNumber}
                  </p>
                </div>
              )}

              <p className="mb-8 font-inter text-sm leading-relaxed text-brand-black/70 dark:text-brand-white/75">
                {t("success.message")}
              </p>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Y2KButton href="/" variant="primary" size="lg">
                  <ShoppingBag size={14} aria-hidden="true" />
                  {t("general:actions.continueShopping")}
                </Y2KButton>
                {orderNumber && (
                  <Y2KButton href={`/order/track?order=${orderNumber}`} variant="ghost" size="lg">
                    {t("success.trackOrder")}
                  </Y2KButton>
                )}
              </div>
            </m.div>
          </div>
        </Y2KPanel>
      </m.div>
    </div>
  );
}
