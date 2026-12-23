"use client";
/**
 * Component: PhoneInput — input de telefone com seletor de DDI e máscara dinâmica.
 *
 * Gerencia troca de país/máscara e aplica os primitivos visuais compartilhados de formulário.
 *
 * Usado em: IdentificationModule, IdentificationModuleMobile e formulários RHF.
 */
import { useState } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { InputError, InputLabel, applyMask, inputCls } from "./_shared";

interface Country {
  code: string;
  flag: string;
  label: string;
  mask: string;
  placeholder: string;
}

const COUNTRIES: Country[] = [
  { code: "+55",  flag: "🇧🇷", label: "Brasil",      mask: "(##) #####-####", placeholder: "(11) 99999-9999" },
  { code: "+1",   flag: "🇺🇸", label: "EUA",         mask: "(###) ###-####",  placeholder: "(555) 123-4567" },
  { code: "+44",  flag: "🇬🇧", label: "Reino Unido", mask: "#### ### ####",   placeholder: "7700 900 123"   },
  { code: "+351", flag: "🇵🇹", label: "Portugal",    mask: "### ### ###",     placeholder: "912 345 678"    },
  { code: "+54",  flag: "🇦🇷", label: "Argentina",   mask: "## ####-####",    placeholder: "11 1234-5678"   },
  { code: "+52",  flag: "🇲🇽", label: "México",      mask: "## #### ####",    placeholder: "55 1234 5678"   },
];

export interface PhoneInputProps {
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  id?: string;
  defaultCountryCode?: string;
  className?: string;
}

export function PhoneInput({
  label,
  value = "",
  onChange,
  onBlur,
  disabled,
  required,
  error,
  id,
  defaultCountryCode = "+55",
  className,
}: PhoneInputProps) {
  const { t } = useTranslation("general");
  const [country, setCountry] = useState<Country>(
    COUNTRIES.find((c) => c.code === defaultCountryCode) ?? COUNTRIES[0],
  );

  function handleCountryChange(code: string) {
    const next = COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
    setCountry(next);
    onChange?.("");
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange?.(applyMask(e.target.value, country.mask));
  }

  return (
    <div className={clsx("flex flex-col", className)}>
      {label && <InputLabel htmlFor={id} label={label} required={required} />}

      <div className="flex w-full gap-2">
        <select
          value={country.code}
          onChange={(e) => handleCountryChange(e.target.value)}
          disabled={disabled}
          aria-label={t("phone.countryCodeAria")}
          className={clsx(
            "w-24 shrink-0 cursor-pointer rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-1.5 py-2.5 font-inter text-sm text-brand-black shadow-[2px_2px_0px] shadow-brand-purple/20",
            "transition-all duration-200 focus:border-brand-pink focus:shadow-[3px_3px_0px] focus:shadow-brand-purple focus:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "dark:border-brand-pink/80 dark:bg-brand-dark-surface-0 dark:text-brand-white dark:focus:border-brand-pink-light dark:focus:shadow-brand-pink/70",
          )}
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.code}
            </option>
          ))}
        </select>

        <input
          id={id}
          type="tel"
          value={value}
          onChange={handlePhoneChange}
          onBlur={onBlur}
          placeholder={country.placeholder}
          disabled={disabled}
          maxLength={country.mask.length}
          className={inputCls(error, "min-w-0 flex-1")}
        />
      </div>

      <InputError message={error} />
    </div>
  );
}
