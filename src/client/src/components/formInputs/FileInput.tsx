import { Label } from "@heroui/react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { Paperclip } from "lucide-react";
import { getFieldError } from "./getFieldError";

type FileInputProps = {
  field: AnyFieldApi;
  label: string;
  accept?: string;
  /** Name of an already-uploaded file (shown as the current value on edit). */
  currentFileName?: string;
};

/** File upload wired to a TanStack Form field (stores the raw File). */
export function FileInput({
  field,
  label,
  accept,
  currentFileName,
}: FileInputProps) {
  const error = getFieldError(field);
  const file = field.state.value as File | undefined;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <Label>{label}</Label>
      <label className="flex cursor-pointer items-center gap-2 rounded-medium border border-dashed border-default-300 px-3 py-2.5 text-sm text-default-600 transition-colors hover:border-default-400 hover:bg-default-50">
        <Paperclip className="size-4 shrink-0" />
        <span className="truncate">
          {file?.name ??
            (currentFileName ? `Current: ${currentFileName}` : "Choose a file")}
        </span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          name={field.name}
          onBlur={field.handleBlur}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            field.handleChange(selected ?? undefined);
          }}
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
