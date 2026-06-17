import { Modal } from "#/components/molecules";
import { ExternalLink } from "lucide-react";

export type TAttachmentKind = "image" | "pdf";

/** A single attachment to preview in the modal. */
export type TAttachmentPreview = {
  kind: TAttachmentKind;
  url: string;
  title: string;
};

type AttachmentPreviewModalProps = {
  /** The attachment to show; `null` keeps the modal closed. */
  attachment: TAttachmentPreview | null;
  onOpenChange: (isOpen: boolean) => void;
};

/** Modal that previews a notice's image or PDF attachment. */
export function AttachmentPreviewModal({
  attachment,
  onOpenChange,
}: AttachmentPreviewModalProps) {
  return (
    <Modal
      isOpen={attachment !== null}
      onOpenChange={onOpenChange}
      title={attachment?.title ?? "Attachment"}
      size="lg"
      footer={
        attachment ? (
          <a
            href={attachment.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            Open in new tab <ExternalLink className="size-4" />
          </a>
        ) : undefined
      }
    >
      {attachment?.kind === "image" ? (
        <img
          src={attachment.url}
          alt={attachment.title}
          className="mx-auto max-h-[70vh] w-auto rounded-medium object-contain"
        />
      ) : attachment?.kind === "pdf" ? (
        <iframe
          src={attachment.url}
          title={attachment.title}
          className="h-[70vh] w-full rounded-medium border border-default-200"
        />
      ) : null}
    </Modal>
  );
}
