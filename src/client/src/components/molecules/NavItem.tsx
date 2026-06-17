import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

type NavItemProps = {
  to: string;
  label: string;
  icon: LucideIcon;
};

/** Sidebar navigation link with active styling. */
export function NavItem({ to, label, icon: Icon }: NavItemProps) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-medium px-3 py-2 text-sm font-medium text-default-600 transition-colors hover:bg-default-100 hover:text-foreground"
      activeProps={{
        className: "bg-primary/10 text-primary hover:bg-primary/15",
      }}
    >
      <Icon className="size-4.5 shrink-0" />
      <span>{label}</span>
    </Link>
  );
}
