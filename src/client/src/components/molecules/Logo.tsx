import { Landmark } from "lucide-react";

type LogoProps = {
  /** Hide the wordmark and show only the mark (e.g. collapsed sidebar). */
  iconOnly?: boolean;
};

/** App brand mark used in the sidebar and login screen. */
export function Logo({ iconOnly = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-medium bg-primary text-primary-foreground">
        <Landmark className="size-5" />
      </span>
      {iconOnly ? null : (
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold text-foreground">
            Govt Portal
          </span>
          <span className="text-xs text-default-500">Admin Dashboard</span>
        </span>
      )}
    </div>
  );
}
