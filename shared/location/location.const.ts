/**
 * Const: location — siglas oficiais das 27 unidades federativas do Brasil.
 *
 * Fornece tupla imutável, objeto const, opções de select e type guard `isBrazilianState`.
 *
 * Usado em: AddressModule, AddressModuleMobile, schemas de checkout, ViaCEP e frete.
 */
export const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export type BrazilianState = (typeof BRAZILIAN_STATES)[number];

export const BrazilianState = {
  AC: "AC",
  AL: "AL",
  AP: "AP",
  AM: "AM",
  BA: "BA",
  CE: "CE",
  DF: "DF",
  ES: "ES",
  GO: "GO",
  MA: "MA",
  MT: "MT",
  MS: "MS",
  MG: "MG",
  PA: "PA",
  PB: "PB",
  PR: "PR",
  PE: "PE",
  PI: "PI",
  RJ: "RJ",
  RN: "RN",
  RS: "RS",
  RO: "RO",
  RR: "RR",
  SC: "SC",
  SP: "SP",
  SE: "SE",
  TO: "TO",
} as const satisfies Record<BrazilianState, BrazilianState>;

export const BRAZILIAN_STATE_OPTIONS = BRAZILIAN_STATES.map((state) => ({
  value: state,
  label: state,
}));

const BRAZILIAN_STATE_SET = new Set<string>(BRAZILIAN_STATES);

export function isBrazilianState(value: unknown): value is BrazilianState {
  return typeof value === "string" && BRAZILIAN_STATE_SET.has(value);
}
