import { FieldError, Label, TextArea, TextField } from "@heroui/react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { getFieldError } from "./getFieldError";

type TextareaInputProps = {
  field: AnyFieldApi;
  label: string;
  placeholder?: string;
  rows?: number;
  isRequired?: boolean;
};

/** Multi-line text input wired to a TanStack Form field. */
export function TextareaInput({
  field,
  label,
  placeholder,
  rows = 5,
  isRequired,
}: TextareaInputProps) {
  const error = getFieldError(field);

  return (
    <TextField
      name={field.name}
      value={(field.state.value as string) ?? ""}
      onChange={(value: string) => field.handleChange(value)}
      onBlur={field.handleBlur}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      className="flex w-full flex-col gap-1.5"
    >
      <Label>{label}</Label>
      <TextArea rows={rows} placeholder={placeholder} />
      {error ? <FieldError>{error}</FieldError> : null}
    </TextField>
  );
}
