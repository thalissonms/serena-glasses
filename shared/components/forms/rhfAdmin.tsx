/**
 * Component: rhfAdmin — wrappers React Hook Form tipados com generics para calendário e preço.
 *
 * Separado de `rhf.tsx` para não incluir CalendarGrid/PriceInput no bundle do checkout.
 *
 * Usado em: formulários administrativos que adotam RHF controlado.
 */
"use client";

import { Controller, type FieldPath, type FieldValues, useFormContext } from "react-hook-form";
import type { RHFInputProps } from "@shared/components/forms/inputs/_shared";
import { DateInput, type DateInputProps } from "@shared/components/forms/inputs/DateInput";
import { DateTimeInput, type DateTimeInputProps } from "@shared/components/forms/inputs/DateTimeInput";
import { PriceInput, type PriceInputProps } from "@shared/components/forms/inputs/PriceInput";

export function RHFDateInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<DateInputProps, TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();
  return (
    <Controller<TFieldValues, FieldPath<TFieldValues>>
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <DateInput
          {...props}
          id={id ?? name}
          value={typeof field.value === "string" ? field.value : ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

export function RHFDateTimeInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<DateTimeInputProps, TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();
  return (
    <Controller<TFieldValues, FieldPath<TFieldValues>>
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <DateTimeInput
          {...props}
          id={id ?? name}
          value={typeof field.value === "string" ? field.value : ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

export function RHFPriceInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<PriceInputProps, TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();
  return (
    <Controller<TFieldValues, FieldPath<TFieldValues>>
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <PriceInput
          {...props}
          id={id ?? name}
          value={typeof field.value === "number" ? field.value : null}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
