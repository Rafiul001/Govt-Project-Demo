import type { AnyFieldApi } from "@tanstack/react-form";

/**
 * Returns the first validation message for a TanStack Form field, but only once
 * the field has been touched. Standard-schema (zod) issues are objects with a
 * `message`; we also tolerate plain string errors.
 */
export function getFieldError(field: AnyFieldApi): string | undefined {
  if (!field.state.meta.isTouched) return undefined;
  const [first] = field.state.meta.errors;
  if (!first) return undefined;
  if (typeof first === "string") return first;
  if (typeof first === "object" && "message" in first) {
    return String((first as { message: unknown }).message);
  }
  return String(first);
}
