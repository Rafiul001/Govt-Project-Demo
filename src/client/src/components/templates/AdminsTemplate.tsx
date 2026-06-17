import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PaginationBar,
  SearchInput,
} from "#/components/molecules";
import { AdminFormModal, AdminsTable } from "#/components/organisms";
import { useAdmins, useDeleteAdmin } from "#/hooks/useAdmins";
import { useMe } from "#/hooks/useAuth";
import { ADMIN_TYPE, type TPublicAdmin } from "#/types";
import { Button } from "@heroui/react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

const PAGE_SIZE = 20;

/** Admins management page (create/update/delete) — SUPER_ADMIN only. */
export function AdminsTemplate() {
  const navigate = useNavigate();
  const { data: me } = useMe();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useAdmins({
    search,
    page,
    limit: PAGE_SIZE,
  });
  const deleteAdmin = useDeleteAdmin();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<TPublicAdmin | null>(null);
  const [deleting, setDeleting] = useState<TPublicAdmin | null>(null);

  // Guard: non-super admins cannot view this page.
  useEffect(() => {
    if (me && me.adminType !== ADMIN_TYPE.SUPER_ADMIN) {
      void navigate({ to: "/notices" });
    }
  }, [me, navigate]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setIsFormOpen(true);
  };

  const openEdit = (admin: TPublicAdmin) => {
    setEditing(admin);
    setIsFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    await deleteAdmin.mutateAsync(deleting._id);
    setDeleting(null);
  };

  const admins = data?.admins ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Admins"
        subtitle="Create, update and remove dashboard administrators"
        actions={
          <Button onPress={openCreate}>
            <Plus className="size-4" />
            New admin
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={handleSearch}
        placeholder="Search admins by name…"
      />

      {isLoading ? (
        <LoadingState label="Loading admins…" />
      ) : isError ? (
        <ErrorState message="Failed to load admins." />
      ) : admins.length === 0 ? (
        <EmptyState
          title="No admins found"
          description="Try a different search, or create a new admin."
        />
      ) : (
        <>
          <AdminsTable
            admins={admins}
            onEdit={openEdit}
            onDelete={(admin) => setDeleting(admin)}
          />
          <PaginationBar
            page={data?.page ?? 1}
            limit={data?.limit ?? PAGE_SIZE}
            total={data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <AdminFormModal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        admin={editing}
      />

      <ConfirmDialog
        isOpen={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete admin"
        message={`Are you sure you want to delete "${deleting?.name}"? This cannot be undone.`}
        isLoading={deleteAdmin.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
