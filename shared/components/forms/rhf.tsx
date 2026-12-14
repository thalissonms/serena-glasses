/**
 * Component: rhf — wrappers React Hook Form tipados com generics para formulários de vitrine e checkout.
 *
 * Mantém inputs de calendário/preço separados em `rhfAdmin.tsx` para evitar peso no bundle do checkout.
 *
 * Usado em: IdentificationModule, AddressModule, PaymentModule e variantes mobile.
 */
"use client";

import type { ReactNode } from "react";
import {
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  useFormContext,
} from "react-hook-form";
import {
  type RHFCheckboxFieldProps,
  type RHFInputProps,
} from "@shared/components/forms/inputs/_shared";
import { CheckboxInput, type CheckboxInputProps } from "@shared/components/forms/inputs/CheckboxInput";
import {
  CEPInput,
  CNPJInput,
  CPFInput,
  MaskedInput,
  type MaskedInputProps,
} from "@shared/components/forms/inputs/MaskedInput";
import { NumberInput, type NumberInputProps } from "@shared/components/forms/inputs/NumberInput";
import { PhoneInput, type PhoneInputProps } from "@shared/components/forms/inputs/PhoneInput";
import { SelectInput, type SelectInputProps } from "@shared/components/forms/inputs/SelectInput";
import { TextInput, type TextInputProps } from "@shared/components/forms/inputs/TextInput";

function RhfController<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  render,
}: {
  name: FieldPath<TFieldValues>;
  rules?: RHFInputProps<object, TFieldValues>["rules"];
  render: (
    field: ControllerRenderProps<TFieldValues, FieldPath<TFieldValues>>,
    fieldState: ControllerFieldState,
  ) => ReactNode;
}) {
  const { control } = useFormContext<TFieldValues>();
  return (
    <Controller<TFieldValues, FieldPath<TFieldValues>>
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => <>{render(field, fieldState)}</>}
    />
  );
}

export function RHFTextInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<TextInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <TextInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFNumberInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<NumberInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <NumberInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "number" || typeof f.value === "string" ? f.value : ""}
          onChange={(v) => {
            if (v === "") {
              f.onChange(undefined);
              return;
            }
            const parsed = Number(v);
            f.onChange(Number.isNaN(parsed) ? undefined : parsed);
          }}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFMaskedInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<MaskedInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <MaskedInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

type MaskedPreset<TFieldValues extends FieldValues = FieldValues> = RHFInputProps<
  Omit<MaskedInputProps, "pattern">,
  TFieldValues
>;

export function RHFCNPJInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: MaskedPreset<TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <CNPJInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFCPFInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: MaskedPreset<TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <CPFInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFCEPInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: MaskedPreset<TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <CEPInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFSelectInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<SelectInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <SelectInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFCheckboxInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  ...props
}: RHFCheckboxFieldProps<CheckboxInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <CheckboxInput
          {...props}
          checked={Boolean(f.value)}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}

export function RHFPhoneInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  rules,
  id,
  ...props
}: RHFInputProps<PhoneInputProps, TFieldValues>) {
  return (
    <RhfController<TFieldValues>
      name={name}
      rules={rules}
      render={(f, s) => (
        <PhoneInput
          {...props}
          id={id ?? name}
          value={typeof f.value === "string" ? f.value : ""}
          onChange={f.onChange}
          onBlur={f.onBlur}
          error={s.error?.message}
        />
      )}
    />
  );
}
