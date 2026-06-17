import { FILE_URLS } from "#/api/apiUrls";
import { Modal } from "#/components/molecules";
import type { TNotice } from "#/types";
import { ExternalLink, FileText } from "lucide-react";
import type { TAttachmentPreview } from "./AttachmentPreviewModal";

type NoticeViewModalProps = {
  /** The notice to view; `null` keeps the modal closed. */
  notice: TNotice | null;
  onOpenChange: (isOpen: boolean) => void;
  /** Opens the attachment preview modal for an image/pdf. */
  onPreview: (attachment: TAttachmentPreview) => void;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** Read-only view of a notice with clickable image/PDF attachments. */
export function NoticeViewModal({
  notice,
  onOpenChange,
  onPreview,
}: NoticeViewModalProps) {
  const imageUrl = notice?.image ? FILE_URLS.image(notice.image) : null;
  const pdfUrl = notice?.pdf ? FILE_URLS.pdf(notice.pdf) : null;

  return (
    <Modal
      isOpen={notice !== null}
      onOpenChange={onOpenChange}
      title={notice?.title ?? "Notice"}
      size="lg"
    >
      {notice ? (
        <div className="flex flex-col gap-4">
          <span className="text-xs text-default-500">
            Created {formatDate(notice.createdAt)}
          </span>

          <p className="whitespace-pre-wrap text-sm text-default-700">
            {notice.description}
          </p>

          {notice.link ? (
            <a
              href={notice.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-1 text-sm text-primary hover:underline"
            >
              {notice.link} <ExternalLink className="size-3.5" />
            </a>
          ) : null}

          {imageUrl || pdfUrl ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-default-500">
                Attachments
              </span>
              <div className="flex flex-wrap gap-3">
                {imageUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPreview({
                        kind: "image",
                        url: imageUrl,
                        title: notice.title,
                      })
                    }
                    className="overflow-hidden rounded-medium border border-default-200 transition hover:border-primary"
                    aria-label="Preview image attachment"
                  >
                    <img
                      src={imageUrl}
                      alt={notice.title}
                      className="size-32 object-cover"
                    />
                  </button>
                ) : null}

                {pdfUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPreview({
                        kind: "pdf",
                        url: pdfUrl,
                        title: notice.title,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-medium border border-default-200 px-4 py-3 text-sm transition hover:border-primary"
                  >
                    <FileText className="size-5 text-danger" /> View PDF
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}
