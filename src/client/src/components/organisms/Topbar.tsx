import { AdminTypeBadge, ThemeToggle } from "#/components/molecules";
import type { TPublicAdmin } from "#/types";
import { Avatar, AvatarFallback, Button } from "@heroui/react";
import { LogOut } from "lucide-react";

type TopbarProps = {
  admin: TPublicAdmin;
  isLoggingOut: boolean;
  onLogout: () => void;
};

/** Dashboard top bar showing the current admin and a logout action. */
export function Topbar({ admin, isLoggingOut, onLogout }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-default-200 bg-content1/80 px-6 py-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {admin.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-medium text-foreground">
            {admin.name}
          </span>
          <span className="text-xs text-default-500">Signed in</span>
        </div>
        <AdminTypeBadge adminType={admin.adminType} />
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button
          variant="outline"
          size="sm"
          isDisabled={isLoggingOut}
          onPress={onLogout}
        >
          <LogOut className="size-4" />
          {isLoggingOut ? "Logging out…" : "Logout"}
        </Button>
      </div>
    </header>
  );
}
