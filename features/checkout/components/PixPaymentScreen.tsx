"use client";
/**
 * Component: PixPaymentScreen — tela de pagamento via PIX com polling de confirmação.
 *
 * Exibe QR Code, código copia-e-cola, contagem de expiração e monitoramento automático do
 * status do pedido dentro de um painel chanfrado Y2K.
 *
 * Usado em: CheckoutContentPage e CheckoutMobileContent.
 */
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, Loader2, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

interface PixPaymentScreenProps {
  orderNumber: string;
  orderId: string;
  qrCodeBase64: string;
  pixCopyPaste: string;
  totalBRL: string;
}

export function PixPaymentScreen({
  orderNumber,
  orderId,
  qrCodeBase64,
  pixCopyPaste,
  totalBRL,
}: PixPaymentScreenProps) {
  const { t } = useTranslation(["checkout", "general"]);
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "checking">("pending");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  async function handleCopy() {
    await navigator.clipboard.writeText(pixCopyPaste);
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
      pollRef.current = setTimeout(pollStatus, 5000);
    }

    pollRef.current = setTimeout(pollStatus, 5000);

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
              {t("pixScreen.title")}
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
              {t("pixScreen.orderPrefix")}{" "}
              <span className="font-mono font-black text-brand-black dark:text-brand-white">
                #{orderNumber}
              </span>
            </p>
            <p className="font-family-jocham text-3xl text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink [-webkit-text-stroke:1px_rgba(0,0,0,0.35)]">
              {totalBRL}
            </p>
          </div>

          {qrCodeBase64 ? (
            <div className="rounded-lg border-4 border-brand-black/80 bg-brand-light-surface-0 p-3 shadow-[4px_4px_0px] shadow-brand-purple dark:border-brand-pink dark:shadow-brand-pink/80">
              <Image
                src={`data:image/png;base64,${qrCodeBase64}`}
                alt={t("pixScreen.qrAlt")}
                width={200}
                height={200}
                unoptimized
                className="block rounded-sm"
              />
            </div>
          ) : (
            <div className="flex h-[200px] w-[200px] items-center justify-center rounded-lg border-4 border-brand-black/80 bg-brand-light-surface-0 shadow-[4px_4px_0px] shadow-brand-purple dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/80">
              <QrCode size={80} className="text-brand-pink/60 dark:text-brand-pink-light/60" aria-hidden="true" />
            </div>
          )}

          <div className="w-full">
            <p className="mb-2 font-mono text-xs font-extrabold tracking-widest text-brand-black/75 uppercase dark:text-brand-pink-light">
              {t("pixScreen.copyPasteLabel")}
            </p>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1 truncate rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-3 py-2.5 font-mono text-xs text-brand-black/80 dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:text-brand-white/80">
                {pixCopyPaste.slice(0, 40)}...
              </div>
              <Y2KButton variant="secondary" size="sm" onClick={handleCopy} className="shrink-0">
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? t("general:actions.copied") : t("general:actions.copy")}
              </Y2KButton>
            </div>
          </div>

          <div className="w-full rounded-md border-2 border-brand-black/75 border-l-4 border-l-brand-pink bg-brand-light-surface-0 px-4 py-3 dark:border-brand-pink/60 dark:border-l-brand-pink dark:bg-brand-dark-surface-0">
            <p className="font-inter text-xs leading-relaxed text-brand-black/75 dark:text-brand-white/80">
              {t("pixScreen.expiryLeadIn")}{" "}
              <strong className="text-brand-black dark:text-brand-white">
                {t("pixScreen.expiryHighlight")}
              </strong>
              . {t("pixScreen.expiryTrail")}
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
