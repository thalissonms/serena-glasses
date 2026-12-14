/**
 * Wrapper compartilhado do cliente Resend para disparo seguro de e-mails transacionais.
 */
import { Resend } from "resend";
import type { OrderEmailType } from "@features/emails/types/email.types";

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
  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send(payload);
  if (result.error) {
    console.error(`[email:${tag}] Resend error:`, result.error);
  }
}
