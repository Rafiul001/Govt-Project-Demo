import { Button, Spinner } from "@heroui/react";
import type { ReactNode } from "react";

type SubmitButtonProps = {
  children: ReactNode;
  isLoading?: boolean;
  isDisabled?: boolean;
  fullWidth?: boolean;
};

/**
 * Submit button for forms. Pair with `<form.Subscribe>` to feed `isLoading`
 * (isSubmitting) and `isDisabled` (!canSubmit) from TanStack Form state.
 */
export function SubmitButton({
  children,
  isLoading = false,
  isDisabled = false,
  fullWidth = false,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      isDisabled={isDisabled || isLoading}
      fullWidth={fullWidth}
    >
      {isLoading ? <Spinner size="sm" /> : children}
    </Button>
  );
}
