import { NoticesTemplate } from "#/components/templates/NoticesTemplate";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_dashboard/notices")({
  component: NoticesTemplate,
});
