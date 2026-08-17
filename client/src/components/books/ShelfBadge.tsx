import { Badge } from "@/components/ui/badge";
import { SHELF_LABELS } from "@/lib/shelf";
import type { ShelfStatus } from "@/types";

const VARIANTS: Record<ShelfStatus, "default" | "secondary" | "outline"> = {
  WANT_TO_READ: "outline",
  READING: "secondary",
  FINISHED: "default",
};

export function ShelfBadge({ status }: { status: ShelfStatus }) {
  return <Badge variant={VARIANTS[status]}>{SHELF_LABELS[status]}</Badge>;
}
