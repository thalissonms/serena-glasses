/**
 * Re-exports enxutos de inputs base e wrappers RHF sem componentes pesados de calendário.
 */
export { TextInput, type TextInputProps } from "@shared/components/forms/inputs/TextInput";
export { NumberInput, type NumberInputProps } from "@shared/components/forms/inputs/NumberInput";
export {
  MaskedInput,
  CNPJInput,
  CPFInput,
  CEPInput,
  type MaskedInputProps,
} from "@shared/components/forms/inputs/MaskedInput";
export { SelectInput, type SelectInputProps, type SelectOption } from "@shared/components/forms/inputs/SelectInput";
export { CheckboxInput, type CheckboxInputProps } from "@shared/components/forms/inputs/CheckboxInput";
export { PhoneInput, type PhoneInputProps } from "@shared/components/forms/inputs/PhoneInput";
export {
  RHFTextInput,
  RHFNumberInput,
  RHFMaskedInput,
  RHFCNPJInput,
  RHFCPFInput,
  RHFCEPInput,
  RHFSelectInput,
  RHFCheckboxInput,
  RHFPhoneInput,
} from "@shared/components/forms/rhf";
