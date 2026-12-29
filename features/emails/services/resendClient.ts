/**
 * Service: resendClient — wrapper compartilhado do cliente Resend para e-mails transacionais.
 *
 * Verifica configuração do ambiente, dispara mensagens via SDK Resend e registra falhas
 * sanitizadas em `public.error_logs` sem interromper o fluxo chamador.
 *
 * Usado em: sendOrderEmail.service.ts e sendReviewRequestEmail.service.ts.
 */
import { Resend } from "resend";
import type { OrderEmailType } from "@features/emails/types/email.types";
import { logSystemError } from "@shared/lib/errorLog";

function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY;
  return !!key && !key.includes("SUBSTITUA");
}

export function getFromAddress(): string {
  return `Serena Glasses <${process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev"}>`;
}

export async function sendTransactionalEmail(
  tag: OrderEmailType,
  payload: Parameters<Resend["emails"]["send"]>[0],
): Promise<void> {
  if (!isResendConfigured()) {
    console.warn(`[email:${tag}] Resend not configured — skipping`);
    return;
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send(payload);
    if (result.error) {
      console.error(`[email:${tag}] Resend error:`, result.error);
      await logSystemError({
        source: `email/resend/${tag}`,
        eventType: "email_error",
        severity: "error",
        message: `Erro da API Resend ao enviar e-mail (${tag})`,
        error: result.error,
        context: { tag },
      });
    }
  } catch (err) {
    console.error(`[email:${tag}] Resend exception:`, err);
    await logSystemError({
      source: `email/resend/${tag}`,
      eventType: "email_error",
      severity: "error",
      message: `Exceção ao enviar e-mail transacional (${tag})`,
      error: err,
      context: { tag },
    });
  }
}
