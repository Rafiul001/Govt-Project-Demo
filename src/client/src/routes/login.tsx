import { LoginTemplate } from "#/components/templates/LoginTemplate";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({
  component: LoginTemplate,
});
