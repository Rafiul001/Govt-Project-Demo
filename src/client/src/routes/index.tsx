import { createFileRoute, redirect } from "@tanstack/react-router";

// Landing route: send users into the dashboard (which redirects to login if
// they are not authenticated).
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/notices" });
  },
});
