"use client";
import { useCallback, useEffect, useState } from "react";
import { useWatch, useFormContext } from "react-hook-form";
import i18n from "@i18n/i18n";
import { isBrazilianState } from "@shared/location/location.const";

type LockedField = "street" | "neighborhood" | "city" | "state";

interface CepAutofillResult {
  lockedFields: Set<LockedField>;
  loading: boolean;
  error: string | null;
  resolved: boolean;
  handleFetch: () => void;
}

interface ViaCepResponse {
  erro?: boolean;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

export function useCepAutofill(): CepAutofillResult {
  const { control, setValue } = useFormContext();
  const cep = useWatch({ control, name: "address.cep" }) as string;

  const [lockedFields, setLockedFields] = useState<Set<LockedField>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    setResolved(false);
    setLockedFields(new Set());
    setError(null);
  }, [cep]);

  const handleFetch = useCallback(() => {
    const clean = (cep ?? "").replace(/\D/g, "");
    if (clean.length !== 8) return;

    setLoading(true);
    setError(null);
    setLockedFields(new Set());

    fetch(`https://viacep.com.br/ws/${clean}/json/`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: ViaCepResponse) => {
        if (data.erro) {
          setError(i18n.t("checkout:address.cepNotFound"));
          setResolved(true);
          return;
        }

        const locked = new Set<LockedField>();
        const fields: Array<[LockedField, string | undefined]> = [
          ["street", data.logradouro],
          ["neighborhood", data.bairro],
          ["city", data.localidade],
          ["state", isBrazilianState(data.uf) ? data.uf : undefined],
        ];

        for (const [field, value] of fields) {
          if (value) {
            setValue(`address.${field}`, value, { shouldValidate: true });
            locked.add(field);
          }
        }

        setLockedFields(locked);
        setResolved(true);
      })
      .catch(() => {
        setError(i18n.t("checkout:address.cepFetchFailed"));
        setResolved(true);
      })
      .finally(() => setLoading(false));
  }, [cep, setValue]);

  return { lockedFields, loading, error, resolved, handleFetch };
}
