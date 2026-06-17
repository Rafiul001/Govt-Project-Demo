import { Button } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationBarProps = {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
};

/** Compact prev/next pagination with a result summary. */
export function PaginationBar({
  page,
  limit,
  total,
  onPageChange,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <p className="text-sm text-default-500">
        {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          isIconOnly
          aria-label="Previous page"
          isDisabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="text-sm text-default-600">
          {page} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          isIconOnly
          aria-label="Next page"
          isDisabled={page >= totalPages}
          onPress={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
