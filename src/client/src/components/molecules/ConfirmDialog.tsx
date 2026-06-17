import { Button } from "@heroui/react";
import { Modal } from "./Modal";

type ConfirmDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
};

/** Destructive-action confirmation dialog (used for deletes). */
export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  message,
  confirmLabel = "Delete",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      size="sm"
      footer={
        <>
          <Button
            variant="ghost"
            isDisabled={isLoading}
            onPress={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" isDisabled={isLoading} onPress={onConfirm}>
            {isLoading ? "Deleting…" : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-default-600">{message}</p>
    </Modal>
  );
}
