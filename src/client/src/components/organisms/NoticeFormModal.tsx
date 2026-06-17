import { getApiErrorMessage } from "#/api/apiClient";
import {
  FileInput,
  SubmitButton,
  TextInput,
  TextareaInput,
} from "#/components/formInputs";
import { Modal } from "#/components/molecules";
import { useCreateNotice, useUpdateNotice } from "#/hooks/useNotices";
import type { TNotice } from "#/types";
import { Button } from "@heroui/react";
import {
  noticeSchema,
  type TNoticeForm,
} from "@shared/validators/notice.validator";
import { useForm } from "@tanstack/react-form";
import { useEffect, useState } from "react";

type NoticeFormModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** When provided the modal edits this notice; otherwise it creates one. */
  notice?: TNotice | null;
};

/** Create / edit notice form in a modal (any authenticated admin). */
export function NoticeFormModal({
  isOpen,
  onOpenChange,
  notice,
}: NoticeFormModalProps) {
  const isEdit = Boolean(notice);
  const createNotice = useCreateNotice();
  const updateNotice = useUpdateNotice();
  const [formError, setFormError] = useState<string | null>(null);

  const buildDefaults = (): TNoticeForm => ({
    title: notice?.title ?? "",
    description: notice?.description ?? "",
    link: notice?.link ?? "",
    image: undefined,
    pdf: undefined,
  });

  const form = useForm({
    defaultValues: buildDefaults(),
    validators: { onChange: noticeSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        if (isEdit && notice) {
          await updateNotice.mutateAsync({
            noticeId: notice._id,
            values: value,
          });
        } else {
          await createNotice.mutateAsync(value);
        }
        onOpenChange(false);
      } catch (error) {
        setFormError(await getApiErrorMessage(error, "Could not save notice"));
      }
    },
  });

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      form.reset(buildDefaults());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, notice]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit notice" : "Create notice"}
      size="lg"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        className="flex flex-col gap-4"
      >
        <form.Field name="title">
          {(field) => (
            <TextInput
              field={field}
              label="Title"
              placeholder="Notice title"
              isRequired
            />
          )}
        </form.Field>

        <form.Field name="description">
          {(field) => (
            <TextareaInput
              field={field}
              label="Description"
              placeholder="Notice details"
              rows={5}
              isRequired
            />
          )}
        </form.Field>

        <form.Field name="link">
          {(field) => (
            <TextInput
              field={field}
              label="Link (optional)"
              type="url"
              placeholder="https://example.gov"
            />
          )}
        </form.Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="image">
            {(field) => (
              <FileInput
                field={field}
                label="Image (optional)"
                accept="image/*"
                currentFileName={notice?.image}
              />
            )}
          </form.Field>

          <form.Field name="pdf">
            {(field) => (
              <FileInput
                field={field}
                label="PDF (optional)"
                accept="application/pdf"
                currentFileName={notice?.pdf}
              />
            )}
          </form.Field>
        </div>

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
                {isEdit ? "Save changes" : "Create notice"}
              </SubmitButton>
            )}
          </form.Subscribe>
        </div>
      </form>
    </Modal>
  );
}
