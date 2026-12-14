/**
 * Lib: viacep — consulta endereço por CEP com validação Zod e cache em memória (TTL 1h).
 *
 * Só armazena null em cache quando ViaCEP confirma erro=true para evitar cachear falhas de rede.
 *
 * Usado em: api/checkout/shipping/quote.
 */
import { z } from "zod";

interface ViaCepResult {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

const viaCepResponseSchema = z.object({
  erro: z.union([z.boolean(), z.literal("true")]).optional(),
  logradouro: z.string().optional(),
  bairro: z.string().optional(),
  localidade: z.string().optional(),
  uf: z.string().optional(),
});

const cache = new Map<string, { value: ViaCepResult | null; expiresAt: number }>();
const TTL = 60 * 60 * 1000;
const TIMEOUT_MS = 4_000;

export async function lookupCep(cep: string): Promise<ViaCepResult | null> {
  const clean = cep.replace(/\D/g, "");
  if (clean.length !== 8) return null;

  const hit = cache.get(clean);
  if (hit && Date.now() < hit.expiresAt) return hit.value;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const parsed = viaCepResponseSchema.safeParse(await res.json());
    if (!parsed.success) return null;

    if (parsed.data.erro) {
      cache.set(clean, { value: null, expiresAt: Date.now() + TTL });
      return null;
    }

    const result: ViaCepResult = {
      street: parsed.data.logradouro ?? "",
      neighborhood: parsed.data.bairro ?? "",
      city: parsed.data.localidade ?? "",
      state: parsed.data.uf ?? "",
    };
    cache.set(clean, { value: result, expiresAt: Date.now() + TTL });
    return result;
  } catch {
    return null;
  }
}
