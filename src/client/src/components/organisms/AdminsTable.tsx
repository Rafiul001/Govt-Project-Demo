import { AdminTypeBadge } from "#/components/molecules";
import type { TPublicAdmin } from "#/types";
import { Button, Table } from "@heroui/react";
import { Pencil, Trash2 } from "lucide-react";

type AdminsTableProps = {
  admins: TPublicAdmin[];
  onEdit: (admin: TPublicAdmin) => void;
  onDelete: (admin: TPublicAdmin) => void;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** Table of admins with edit/delete row actions. */
export function AdminsTable({ admins, onEdit, onDelete }: AdminsTableProps) {
  return (
    <Table>
      <Table.Content aria-label="Admins">
        <Table.Header>
          <Table.Column id="name" isRowHeader>
            Name
          </Table.Column>
          <Table.Column id="type">Type</Table.Column>
          <Table.Column id="created">Created</Table.Column>
          <Table.Column id="actions">Actions</Table.Column>
        </Table.Header>
        <Table.Body>
          {admins.map((admin) => (
            <Table.Row key={admin._id} id={admin._id}>
              <Table.Cell>{admin.name}</Table.Cell>
              <Table.Cell>
                <AdminTypeBadge adminType={admin.adminType} />
              </Table.Cell>
              <Table.Cell>{formatDate(admin.createdAt)}</Table.Cell>
              <Table.Cell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    isIconOnly
                    aria-label={`Edit ${admin.name}`}
                    onPress={() => onEdit(admin)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    isIconOnly
                    aria-label={`Delete ${admin.name}`}
                    onPress={() => onDelete(admin)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Content>
    </Table>
  );
}
