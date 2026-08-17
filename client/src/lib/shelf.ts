import type { ShelfStatus } from "@/types";

export const SHELF_STATUSES: ShelfStatus[] = ["WANT_TO_READ", "READING", "FINISHED"];

export const SHELF_LABELS: Record<ShelfStatus, string> = {
  WANT_TO_READ: "Want to Read",
  READING: "Reading",
  FINISHED: "Finished",
};

// Same shadow shape everywhere, only the color changes per shelf status.
export const SHELF_HOVER_SHADOW: Record<ShelfStatus, string> = {
  WANT_TO_READ: "hover:shadow-lg hover:shadow-status-want/25",
  READING: "hover:shadow-lg hover:shadow-status-reading/25",
  FINISHED: "hover:shadow-lg hover:shadow-status-finished/25",
};
