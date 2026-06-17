import { FieldError, Input, Label, TextField } from "@heroui/react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { getFieldError } from "./getFieldError";

type PasswordInputProps = {
  field: AnyFieldApi;
  label: string;
  placeholder?: string;
  isRequired?: boolean;
  autoComplete?: string;
};

/** Password input wired to a TanStack Form field. */
export function PasswordInput({
  field,
  label,
  placeholder,
  isRequired,
  autoComplete = "current-password",
}: PasswordInputProps) {
  const error = getFieldError(field);

  return (
    <TextField
      name={field.name}
      type="password"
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
