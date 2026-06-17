import { getApiErrorMessage } from "#/api/apiClient";
import {
  PasswordInput,
  SubmitButton,
  TextInput,
} from "#/components/formInputs";
import { useLogin } from "#/hooks/useAuth";
import { loginSchema } from "@shared/validators/auth.validator";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

type LoginFormProps = {
  onSuccess: () => void;
};

/** Admin login form (name + password) backed by TanStack Form + zod. */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { name: "", password: "" },
    validators: { onChange: loginSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await login.mutateAsync(value);
        onSuccess();
      } catch (error) {
        setFormError(await getApiErrorMessage(error, "Login failed"));
      }
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field name="name">
        {(field) => (
          <TextInput
            field={field}
            label="Name"
            placeholder="Your admin name"
            autoComplete="username"
            isRequired
          />
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <PasswordInput
            field={field}
            label="Password"
            placeholder="••••••••"
            autoComplete="current-password"
            isRequired
          />
        )}
      </form.Field>

      {formError ? <p className="text-sm text-danger">{formError}</p> : null}

      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit, isSubmitting]) => (
          <SubmitButton
            fullWidth
            isLoading={isSubmitting}
            isDisabled={!canSubmit}
          >
            Sign in
          </SubmitButton>
        )}
      </form.Subscribe>
    </form>
  );
}
