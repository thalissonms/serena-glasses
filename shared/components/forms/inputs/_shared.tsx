/**
 * Component: _shared — primitivos de layout, máscara e tipagem RHF para inputs de formulário.
 *
 * Exporta InputLabel, InputError, InputHint, inputCls, applyMask e tipos genéricos `RHFInputProps`.
 *
 * Usado em: shared/components/forms/rhf, rhfAdmin e inputs/*.
 */
import clsx from "clsx";
import type { FieldPath, FieldValues, RegisterOptions } from "react-hook-form";

export type InputVariant = "checkout" | "admin" | "search";

export type RHFInputProps<TProps, TFieldValues extends FieldValues = FieldValues> = Omit<
  TProps,
  "value" | "onChange" | "onBlur" | "error"
> & {
  name: FieldPath<TFieldValues>;
  rules?: RegisterOptions<TFieldValues, FieldPath<TFieldValues>>;
};

export type RHFCheckboxFieldProps<TProps, TFieldValues extends FieldValues = FieldValues> = Omit<
  TProps,
  "checked" | "onChange" | "onBlur" | "error"
> & {
  name: FieldPath<TFieldValues>;
  rules?: RegisterOptions<TFieldValues, FieldPath<TFieldValues>>;
};

export function InputLabel({
  htmlFor,
  label,
  required,
  variant = "checkout",
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  variant?: InputVariant;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={
        variant === "admin"
          ? "block font-poppins text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1"
          : "mb-1.5 block font-poppins text-xs font-bold tracking-wider text-brand-black/80 uppercase dark:text-brand-pink-light"
      }
    >
      {label}
      {required && <span className="ml-0.5 text-brand-pink dark:text-brand-yellow">*</span>}
    </label>
  );
}

export function InputError({ message, variant = "checkout" }: { message?: string; variant?: InputVariant }) {
  if (!message) return null;
  return (
    <p
      className={
        variant === "admin"
          ? "font-inter text-xs text-red-400 mt-1"
          : "font-poppins text-xs text-red-500 dark:text-red-400 mt-1"
      }
    >
      {message}
    </p>
  );
}

export function InputHint({ message, variant = "checkout" }: { message?: string; variant?: InputVariant }) {
  if (!message) return null;
  return (
    <p
      className={
        variant === "admin"
          ? "font-inter text-[11px] text-gray-500 mt-1"
          : "font-inter text-xs text-gray-500 dark:text-gray-400 mt-1"
      }
    >
      {message}
    </p>
  );
}

export function inputCls(error?: string, extra?: string, variant: InputVariant = "checkout") {
  if (variant === "admin") {
    return clsx(
      "w-full px-3 py-2 border-2 font-inter text-sm bg-[#1a1a1a] text-white placeholder:text-gray-500",
      "outline-none transition-colors duration-150",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error
        ? "border-red-500 focus:border-red-500"
        : "border-white/10 focus:border-brand-pink",
      extra,
    );
  }
  if (variant === "search") {
    return clsx(
      "w-full px-2 py-2 border-2 border-black dark:border-brand-pink-light",
      "bg-brand-pink-light dark:bg-brand-pink-dark",
      "font-poppins uppercase text-xs",
      "placeholder-brand-pink/60 placeholder:font-semibold dark:placeholder:text-brand-pink-light/20",
      "outline-none transition-colors duration-150",
      extra,
    );
  }
  return clsx(
    "w-full rounded-md border-2 bg-brand-light-surface-0 px-3 py-2.5 font-inter text-sm text-brand-black shadow-[2px_2px_0px] shadow-brand-purple/20 placeholder:text-brand-black/40",
    "transition-all duration-200 focus:outline-none focus:shadow-[3px_3px_0px] focus:shadow-brand-purple dark:bg-brand-dark-surface-0 dark:text-brand-white dark:placeholder:text-brand-white/35 dark:focus:shadow-brand-pink/70",
    "disabled:cursor-not-allowed disabled:opacity-50",
    error
      ? "border-brand-danger focus:border-brand-danger"
      : "border-brand-black/80 focus:border-brand-pink dark:border-brand-pink/80 dark:focus:border-brand-pink-light",
    extra,
  );
}

export function applyMask(value: string, pattern: string): string {
  const digits = value.replace(/\D/g, "");
  let result = "";
  let di = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (di >= digits.length) break;
    result += pattern[i] === "#" ? digits[di++] : pattern[i];
  }
  return result;
}
