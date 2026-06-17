import { Logo, NavItem } from "#/components/molecules";
import { FileText, Users } from "lucide-react";

type SidebarProps = {
  /** Only super admins see the Admins navigation item. */
  isSuperAdmin: boolean;
};

/** Left navigation rail for the dashboard. */
export function Sidebar({ isSuperAdmin }: SidebarProps) {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col gap-6 border-r border-default-200 bg-content1 px-4 py-6">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-default-400">
          Manage
        </p>
        <NavItem to="/notices" label="Notices" icon={FileText} />
        {isSuperAdmin ? (
          <NavItem to="/admins" label="Admins" icon={Users} />
        ) : null}
      </nav>

      <p className="mt-auto px-3 text-xs text-default-400">
        © {new Date().getFullYear()} Govt Portal
      </p>
    </aside>
  );
}
