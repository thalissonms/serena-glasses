"use client";
/**
 * Component: BoletoPaymentScreen — tela de pagamento por boleto com cópia de código.
 *
 * Exibe PDF externo, linha digitável copiável, aviso de vencimento e polling periódico de
 * confirmação dentro de um painel chanfrado Y2K.
 *
 * Usado em: CheckoutContentPage e CheckoutMobileContent.
 */
import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, FileText, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

interface BoletoPaymentScreenProps {
  orderNumber: string;
  orderId: string;
  boletoUrl: string;
  barcode: string;
  totalBRL: string;
}

export function BoletoPaymentScreen({
  orderNumber,
  orderId,
  boletoUrl,
  barcode,
  totalBRL,
}: BoletoPaymentScreenProps) {
  const { t } = useTranslation(["checkout", "general"]);
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "checking">("pending");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  async function handleCopy() {
    await navigator.clipboard.writeText(barcode);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2500);
  }

  useEffect(() => {
    async function pollStatus() {
      setPaymentStatus("checking");
      try {
        const res = await fetch(`/api/orders/${orderId}/status`);
        if (res.ok) {
          const { status } = await res.json();
          if (status === "paid") {
            router.push(`/checkout/success?order=${orderNumber}`);
            return;
          }
        }
      } catch {
        void 0;
      }
      setPaymentStatus("pending");
      pollRef.current = setTimeout(pollStatus, 15000);
    }

    pollRef.current = setTimeout(pollStatus, 15000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [orderId, orderNumber, router]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-8">
      <Y2KPanel className="w-full">
        <Y2KPanelHeader
          left={
            <h2 className="font-poppins text-base font-black tracking-wider text-brand-black uppercase sm:text-lg">
              {t("boletoScreen.title")}
            </h2>
          }
          right={
            paymentStatus === "checking" ? (
              <Loader2 size={16} className="animate-spin text-brand-black" aria-hidden="true" />
            ) : undefined
          }
        />

        <div className="flex flex-col items-center gap-6 px-6 pt-3 pb-8">
          <div className="text-center">
            <p className="mb-1 font-inter text-sm text-brand-black/65 dark:text-brand-white/70">
              {t("boletoScreen.orderPrefix")}{" "}
              <span className="font-mono font-black text-brand-black dark:text-brand-white">
                #{orderNumber}
              </span>
            </p>
            <p className="font-family-jocham text-3xl text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink [-webkit-text-stroke:1px_rgba(0,0,0,0.35)]">
              {totalBRL}
            </p>
          </div>

          <div className="flex h-24 w-24 items-center justify-center rounded-lg border-4 border-brand-black/80 bg-brand-light-surface-0 shadow-[4px_4px_0px] shadow-brand-purple dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/80">
            <FileText size={48} className="text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
          </div>

          {boletoUrl && (
            <Y2KButton href={boletoUrl} external variant="primary" size="lg" fullWidth>
              <ExternalLink size={16} aria-hidden="true" />
              {t("boletoScreen.openPdf")}
            </Y2KButton>
          )}

          {barcode && (
            <div className="w-full">
              <p className="mb-2 font-mono text-xs font-extrabold tracking-widest text-brand-black/75 uppercase dark:text-brand-pink-light">
                {t("boletoScreen.barcodeLabel")}
              </p>
              <div className="flex gap-2">
                <div className="min-w-0 flex-1 truncate rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-3 py-2.5 font-mono text-xs text-brand-black/80 dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:text-brand-white/80">
                  {barcode}
                </div>
                <Y2KButton variant="secondary" size="sm" onClick={handleCopy} className="shrink-0">
                  {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {copied ? t("general:actions.copied") : t("general:actions.copy")}
                </Y2KButton>
              </div>
            </div>
          )}

          <div className="w-full rounded-md border-2 border-brand-black/75 border-l-4 border-l-brand-pink bg-brand-light-surface-0 px-4 py-3 dark:border-brand-pink/60 dark:border-l-brand-pink dark:bg-brand-dark-surface-0">
            <p className="font-inter text-xs leading-relaxed text-brand-black/75 dark:text-brand-white/80">
              {t("boletoScreen.dueLeadIn")}{" "}
              <strong className="text-brand-black dark:text-brand-white">
                {t("boletoScreen.dueHighlight")}
              </strong>
              . {t("boletoScreen.dueTrail")}
            </p>
          </div>

          <Y2KButton href="/" variant="ghost" size="lg" fullWidth>
            {t("general:actions.continueShopping")}
          </Y2KButton>
        </div>
      </Y2KPanel>
    </div>
  );
}
