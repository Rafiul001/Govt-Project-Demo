import { getApiErrorMessage } from "#/api/apiClient";
import {
  PasswordInput,
  SelectInput,
  SubmitButton,
  TextInput,
  type TSelectOption,
} from "#/components/formInputs";
import { Modal } from "#/components/molecules";
import { useCreateAdmin, useUpdateAdmin } from "#/hooks/useAdmins";
import { ADMIN_TYPE, ADMIN_TYPE_LABELS, type TPublicAdmin } from "#/types";
import { Button } from "@heroui/react";
import { adminFormSchema } from "@shared/validators/admin.validator";
import { useForm } from "@tanstack/react-form";
import { useEffect, useState } from "react";

const adminTypeOptions: TSelectOption[] = [
  { value: ADMIN_TYPE.SUPER_ADMIN, label: ADMIN_TYPE_LABELS.SUPER_ADMIN },
  { value: ADMIN_TYPE.DISTRICT_ADMIN, label: ADMIN_TYPE_LABELS.DISTRICT_ADMIN },
];

type AdminFormModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** When provided the modal edits this admin; otherwise it creates a new one. */
  admin?: TPublicAdmin | null;
};

/** Create / edit admin form in a modal (SUPER_ADMIN only). */
export function AdminFormModal({
  isOpen,
  onOpenChange,
  admin,
}: AdminFormModalProps) {
  const isEdit = Boolean(admin);
  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const [formError, setFormError] = useState<string | null>(null);

  const buildDefaults = () => ({
    name: admin?.name ?? "",
    adminType: admin?.adminType ?? ADMIN_TYPE.DISTRICT_ADMIN,
    password: "",
  });

  const form = useForm({
    defaultValues: buildDefaults(),
    validators: { onChange: adminFormSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        if (isEdit && admin) {
          await updateAdmin.mutateAsync({
            adminId: admin._id,
            values: {
              name: value.name,
              adminType: value.adminType,
              password: value.password || undefined,
            },
          });
        } else {
          if (!value.password) {
            setFormError("Password is required");
            return;
          }
          // A super admin can only create district admins, so the type is
          // never sent — the server forces DISTRICT_ADMIN.
          await createAdmin.mutateAsync({
            name: value.name,
            password: value.password,
          });
        }
        onOpenChange(false);
      } catch (error) {
        setFormError(await getApiErrorMessage(error, "Could not save admin"));
      }
    },
  });

  // Re-seed the form whenever the modal opens or the target admin changes.
  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      form.reset(buildDefaults());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, admin]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit admin" : "Create admin"}
    >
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
              placeholder="Admin name"
              isRequired
            />
          )}
        </form.Field>

        {/* Admin type is only editable for existing admins. New admins are
            always created as district admins. */}
        {isEdit ? (
          <form.Field name="adminType">
            {(field) => (
              <SelectInput
                field={field}
                label="Admin type"
                options={adminTypeOptions}
                isRequired
              />
            )}
          </form.Field>
        ) : null}

        <form.Field name="password">
          {(field) => (
            <PasswordInput
              field={field}
              label={isEdit ? "New password (optional)" : "Password"}
              placeholder="••••••••"
              autoComplete="new-password"
              isRequired={!isEdit}
            />
          )}
        </form.Field>

        {formError ? <p className="text-sm text-danger">{formError}</p> : null}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onPress={() => onOpenChange(false)}>
            Cancel
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <SubmitButton isLoading={isSubmitting} isDisabled={!canSubmit}>
                {isEdit ? "Save changes" : "Create admin"}
              </SubmitButton>
            )}
          </form.Subscribe>
        </div>
      </form>
    </Modal>
  );
}
