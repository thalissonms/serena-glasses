"use client";
/**
 * Hook: useCheckoutDraft — persiste e restaura rascunho de checkout em sessionStorage.
 *
 * Valida rascunho restaurado com schema Zod v4 para descartar payloads corrompidos (sem salvar cartão).
 *
 * Usado em: CheckoutMobileContent, CheckoutContentPage.
 */
import { useEffect, useRef } from "react";
import { z } from "zod";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { BrazilianState } from "@shared/location/location.const";
import { STEP_KEYS, type CheckoutStep } from "./useCheckoutSteps";

const DRAFT_KEY = "serena.checkout-draft";

const checkoutDraftSchema = z.object({
  identification: z
    .object({
      fullName: z.string().optional(),
      cpf: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
  address: z
    .object({
      cep: z.string().optional(),
      street: z.string().optional(),
      number: z.string().optional(),
      complement: z.string().optional(),
      neighborhood: z.string().optional(),
      city: z.string().optional(),
      state: z.enum(BrazilianState).catch(BrazilianState.SP).optional(),
    })
    .optional(),
  paymentMethod: z.enum(PaymentMethod).optional().catch(undefined),
  step: z.enum(STEP_KEYS).optional().catch(undefined),
});

type DraftPayload = z.infer<typeof checkoutDraftSchema>;

function readDraft(): DraftPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = checkoutDraftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

interface UseCheckoutDraftArgs {
  step?: CheckoutStep;
  onRestoreStep?: (s: CheckoutStep) => void;
}

export function useCheckoutDraft({ step, onRestoreStep }: UseCheckoutDraftArgs = {}) {
  const { watch, setValue } = useCheckoutForm();
  const restoredRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onRestoreStepRef = useRef(onRestoreStep);
  onRestoreStepRef.current = onRestoreStep;

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;

    const draft = readDraft();
    if (!draft) return;

    if (draft.identification) {
      const id = draft.identification;
      if (id.fullName) setValue("identification.fullName", id.fullName);
      if (id.cpf) setValue("identification.cpf", id.cpf);
      if (id.email) setValue("identification.email", id.email);
      if (id.phone) setValue("identification.phone", id.phone);
    }
    if (draft.address) {
      const a = draft.address;
      if (a.cep) setValue("address.cep", a.cep);
      if (a.street) setValue("address.street", a.street);
      if (a.number) setValue("address.number", a.number);
      if (a.complement) setValue("address.complement", a.complement);
      if (a.neighborhood) setValue("address.neighborhood", a.neighborhood);
      if (a.city) setValue("address.city", a.city);
      if (a.state) setValue("address.state", a.state);
    }
    if (draft.paymentMethod) {
      setValue("payment.method", draft.paymentMethod);
    }
    if (draft.step && STEP_KEYS.includes(draft.step)) {
      onRestoreStepRef.current?.(draft.step);
    }
  }, [setValue]);

  useEffect(() => {
    const { unsubscribe } = watch((values) => {
      if (!values.identification && !values.address && !values.payment) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const existing = readDraft() ?? {};
        sessionStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            ...existing,
            identification: values.identification,
            address: values.address,
            paymentMethod: values.payment?.method,
          }),
        );
      }, 250);
    });
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      unsubscribe();
    };
  }, [watch]);

  useEffect(() => {
    if (!step) return;
    const existing = readDraft() ?? {};
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...existing, step }));
  }, [step]);

  return {
    clearDraft: () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      sessionStorage.removeItem(DRAFT_KEY);
    },
  };
}
