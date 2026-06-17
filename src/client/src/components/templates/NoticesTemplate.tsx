import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PaginationBar,
  SearchInput,
} from "#/components/molecules";
import {
  AttachmentPreviewModal,
  NoticeFormModal,
  NoticeViewModal,
  NoticesTable,
  type TAttachmentPreview,
} from "#/components/organisms";
import { useDeleteNotice, useNotices } from "#/hooks/useNotices";
import type { TNotice } from "#/types";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import { useState } from "react";

const PAGE_SIZE = 20;

/** Notices management page (create/update/delete) — any authenticated admin. */
export function NoticesTemplate() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useNotices({
    search,
    page,
    limit: PAGE_SIZE,
  });
  const deleteNotice = useDeleteNotice();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<TNotice | null>(null);
  const [deleting, setDeleting] = useState<TNotice | null>(null);
  const [viewing, setViewing] = useState<TNotice | null>(null);
  const [preview, setPreview] = useState<TAttachmentPreview | null>(null);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setIsFormOpen(true);
  };

  const openEdit = (notice: TNotice) => {
    setEditing(notice);
    setIsFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    await deleteNotice.mutateAsync(deleting._id);
    setDeleting(null);
  };

  const notices = data?.notices ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Notices"
        subtitle="Publish and manage public notices"
        actions={
          <Button onPress={openCreate}>
            <Plus className="size-4" />
            New notice
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={handleSearch}
        placeholder="Search notices by title…"
      />

      {isLoading ? (
        <LoadingState label="Loading notices…" />
      ) : isError ? (
        <ErrorState message="Failed to load notices." />
      ) : notices.length === 0 ? (
        <EmptyState
          title="No notices found"
          description="Try a different search, or create a new notice."
        />
      ) : (
        <>
          <NoticesTable
            notices={notices}
            onView={(notice) => setViewing(notice)}
            onEdit={openEdit}
            onDelete={(notice) => setDeleting(notice)}
            onPreview={(attachment) => setPreview(attachment)}
          />
          <PaginationBar
            page={data?.page ?? 1}
            limit={data?.limit ?? PAGE_SIZE}
            total={data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <NoticeFormModal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        notice={editing}
      />

      <NoticeViewModal
        notice={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        onPreview={(attachment) => setPreview(attachment)}
      />

      <AttachmentPreviewModal
        attachment={preview}
        onOpenChange={(open) => !open && setPreview(null)}
      />

      <ConfirmDialog
        isOpen={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete notice"
        message={`Are you sure you want to delete "${deleting?.title}"? This cannot be undone.`}
        isLoading={deleteNotice.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
