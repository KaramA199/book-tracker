import { Badge } from "@/components/ui/badge";
import { SHELF_LABELS } from "@/lib/shelf";
import { cn } from "@/lib/utils";
import type { ShelfStatus } from "@/types";

export const STATUS_CLASSES: Record<ShelfStatus, string> = {
  WANT_TO_READ: "bg-status-want/15 text-status-want border-status-want/30",
  READING: "bg-status-reading/15 text-status-reading border-status-reading/30",
  FINISHED: "bg-status-finished/15 text-status-finished border-status-finished/30",
};

export const STATUS_DOT_CLASSES: Record<ShelfStatus, string> = {
  WANT_TO_READ: "bg-status-want",
  READING: "bg-status-reading",
  FINISHED: "bg-status-finished",
};

export function ShelfBadge({ status }: { status: ShelfStatus }) {
  return (
    <Badge variant="outline" className={cn(STATUS_CLASSES[status])}>
      {SHELF_LABELS[status]}
    </Badge>
  );
}
