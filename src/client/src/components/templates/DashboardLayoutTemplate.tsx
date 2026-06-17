import { LoadingState } from "#/components/molecules";
import { Sidebar, Topbar } from "#/components/organisms";
import { useLogout, useMe } from "#/hooks/useAuth";
import { ADMIN_TYPE } from "#/types";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

/** Authenticated dashboard shell: sidebar + topbar + routed content. */
export function DashboardLayoutTemplate() {
  const navigate = useNavigate();
  const { data: admin, isLoading, isError } = useMe();
  const logout = useLogout();

  useEffect(() => {
    if (!isLoading && (isError || !admin)) {
      void navigate({ to: "/login" });
    }
  }, [isLoading, isError, admin, navigate]);

  if (isLoading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-default-50">
        <LoadingState label="Loading dashboard…" />
      </div>
    );
  }

  const handleLogout = async () => {
    await logout.mutateAsync();
    void navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen bg-default-50">
      <Sidebar isSuperAdmin={admin.adminType === ADMIN_TYPE.SUPER_ADMIN} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          admin={admin}
          isLoggingOut={logout.isPending}
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-auto p-6">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
