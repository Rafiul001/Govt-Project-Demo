import { DashboardLayoutTemplate } from "#/components/templates/DashboardLayoutTemplate";
import { createFileRoute } from "@tanstack/react-router";

// Pathless layout: wraps all dashboard pages with the sidebar + topbar shell
// and gates them behind authentication.
export const Route = createFileRoute("/_dashboard")({
  component: DashboardLayoutTemplate,
});
