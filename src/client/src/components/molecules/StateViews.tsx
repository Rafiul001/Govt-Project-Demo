import { Spinner } from "@heroui/react";
import { AlertTriangle, Inbox } from "lucide-react";
import type { ReactNode } from "react";

/** Centered loading spinner for query loading states. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-default-500">
      <Spinner />
      <p className="text-sm">{label}</p>
    </div>
  );
}

/** Error panel for failed queries. */
export function ErrorState({
  message = "Something went wrong.",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-danger">
      <AlertTriangle className="size-8" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

/** Empty placeholder for lists with no results. */
export function EmptyState({
  title = "Nothing here yet",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center text-default-500">
      <Inbox className="size-8" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? <p className="text-sm">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
