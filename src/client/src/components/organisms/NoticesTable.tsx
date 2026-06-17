import { FILE_URLS } from "#/api/apiUrls";
import type { TNotice } from "#/types";
import { Button, Table } from "@heroui/react";
import { Eye, ExternalLink, Pencil, Trash2 } from "lucide-react";
import type { TAttachmentPreview } from "./AttachmentPreviewModal";

type NoticesTableProps = {
  notices: TNotice[];
  onView: (notice: TNotice) => void;
  onEdit: (notice: TNotice) => void;
  onDelete: (notice: TNotice) => void;
  onPreview: (attachment: TAttachmentPreview) => void;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** Table of notices with view/edit/delete row actions. */
export function NoticesTable({
  notices,
  onView,
  onEdit,
  onDelete,
  onPreview,
}: NoticesTableProps) {
  return (
    <Table>
      <Table.Content aria-label="Notices">
        <Table.Header>
          <Table.Column id="title" isRowHeader>
            Title
          </Table.Column>
          <Table.Column id="attachments">Attachments</Table.Column>
          <Table.Column id="created">Created</Table.Column>
          <Table.Column id="actions">Actions</Table.Column>
        </Table.Header>
        <Table.Body>
          {notices.map((notice) => {
            const imageUrl = notice.image ? FILE_URLS.image(notice.image) : null;
            const pdfUrl = notice.pdf ? FILE_URLS.pdf(notice.pdf) : null;

            return (
            <Table.Row key={notice._id} id={notice._id}>
              <Table.Cell>
                <div className="flex max-w-md flex-col">
                  <span className="font-medium text-foreground">
                    {notice.title}
                  </span>
                  <span className="truncate text-xs text-default-500">
                    {notice.description}
                  </span>
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="flex flex-wrap gap-2 text-xs text-default-500">
                  {imageUrl ? (
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() =>
                        onPreview({
                          kind: "image",
                          url: imageUrl,
                          title: notice.title,
                        })
                      }
                    >
                      Image
                    </button>
                  ) : null}
                  {pdfUrl ? (
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() =>
                        onPreview({
                          kind: "pdf",
                          url: pdfUrl,
                          title: notice.title,
                        })
                      }
                    >
                      PDF
                    </button>
                  ) : null}
                  {notice.link ? (
                    <a
                      href={notice.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      Link <ExternalLink className="size-3" />
                    </a>
                  ) : null}
                  {!notice.image && !notice.pdf && !notice.link ? "—" : null}
                </div>
              </Table.Cell>
              <Table.Cell>{formatDate(notice.createdAt)}</Table.Cell>
              <Table.Cell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    isIconOnly
                    aria-label={`View ${notice.title}`}
                    onPress={() => onView(notice)}
                  >
                    <Eye className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    isIconOnly
                    aria-label={`Edit ${notice.title}`}
                    onPress={() => onEdit(notice)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    isIconOnly
                    aria-label={`Delete ${notice.title}`}
                    onPress={() => onDelete(notice)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Table.Cell>
            </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Content>
    </Table>
  );
}
