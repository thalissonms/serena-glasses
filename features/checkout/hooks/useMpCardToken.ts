/**
 * Hook: useMpCardToken — inicializa o SDK JS v2 do Mercado Pago e tokeniza dados de cartão no client.
 *
 * Aguarda o carregamento assíncrono de `window.MercadoPago` com limite de tentativas e valida chave pública.
 *
 * Usado em: useCheckoutSubmission.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import i18n from "@i18n/i18n";
import type { MpCardTokenParams, MpInstance } from "@/src/types/globals";

const POLL_INTERVAL_MS = 200;
const MAX_POLL_ATTEMPTS = 75;

export function useMpCardToken() {
  const [isReady, setIsReady] = useState(false);
  const mpRef = useRef<MpInstance | null>(null);

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_MP_PUBLIC_KEY;
    if (!publicKey) return;
    const resolvedKey: string = publicKey;

    function tryInit(): boolean {
      if (typeof window === "undefined" || !window.MercadoPago) return false;
      if (!mpRef.current) {
        mpRef.current = new window.MercadoPago(resolvedKey, { locale: "pt-BR" });
        setIsReady(true);
      }
      return true;
    }

    if (tryInit()) return;

    let attempts = 0;
    const interval = setInterval(() => {
      attempts += 1;
      if (tryInit() || attempts >= MAX_POLL_ATTEMPTS) {
        clearInterval(interval);
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  async function createCardToken(
    params: MpCardTokenParams,
  ): Promise<{ token: string; paymentMethodId: string }> {
    if (!mpRef.current) throw new Error(i18n.t("checkout:errors.paymentUnavailable"));

    const bin = params.cardNumber.replace(/\s/g, "").slice(0, 6);
    const methodsRes = await mpRef.current.getPaymentMethods({ bin });
    const paymentMethodId = methodsRes?.results?.[0]?.id;
    if (!paymentMethodId) throw new Error(i18n.t("checkout:errors.cardBrandUnknown"));

    const result = await mpRef.current.createCardToken(params);
    if (!result?.id) throw new Error(i18n.t("checkout:errors.cardTokenFailed"));

    return { token: result.id, paymentMethodId };
  }

  return { isReady, createCardToken };
}
