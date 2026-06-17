import { FieldError, Input, Label, TextField } from "@heroui/react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { getFieldError } from "./getFieldError";

type TextInputProps = {
  field: AnyFieldApi;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "url";
  isRequired?: boolean;
  autoComplete?: string;
};

/** Single-line text input wired to a TanStack Form field. */
export function TextInput({
  field,
  label,
  placeholder,
  type = "text",
  isRequired,
  autoComplete,
}: TextInputProps) {
  const error = getFieldError(field);

  return (
    <TextField
      name={field.name}
      type={type}
      value={(field.state.value as string) ?? ""}
      onChange={(value: string) => field.handleChange(value)}
      onBlur={field.handleBlur}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      className="flex w-full flex-col gap-1.5"
    >
      <Label>{label}</Label>
      <Input placeholder={placeholder} autoComplete={autoComplete} />
      {error ? <FieldError>{error}</FieldError> : null}
    </TextField>
  );
}
