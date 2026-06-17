import { AdminsTemplate } from "#/components/templates/AdminsTemplate";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_dashboard/admins")({
  component: AdminsTemplate,
});
