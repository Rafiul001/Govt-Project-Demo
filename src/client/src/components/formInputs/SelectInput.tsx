import { FieldError, Label, ListBox, ListBoxItem, Select } from "@heroui/react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { getFieldError } from "./getFieldError";

export type TSelectOption = {
  value: string;
  label: string;
};

type SelectInputProps = {
  field: AnyFieldApi;
  label: string;
  options: TSelectOption[];
  placeholder?: string;
  isRequired?: boolean;
};

/** Dropdown select wired to a TanStack Form field. */
export function SelectInput({
  field,
  label,
  options,
  placeholder = "Select an option",
  isRequired,
}: SelectInputProps) {
  const error = getFieldError(field);
  const value = (field.state.value as string) ?? "";

  return (
    <Select
      placeholder={placeholder}
      selectedKey={value || null}
      onSelectionChange={(key: string | number | null) => {
        field.handleChange(key === null ? "" : String(key));
        field.handleBlur();
      }}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      className="flex w-full flex-col gap-1.5"
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => (
            <ListBoxItem key={option.value} id={option.value}>
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Select.Popover>
      {error ? <FieldError>{error}</FieldError> : null}
    </Select>
  );
}
