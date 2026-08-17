import type { ShelfStatus } from "@/types";

export const SHELF_STATUSES: ShelfStatus[] = ["WANT_TO_READ", "READING", "FINISHED"];

export const SHELF_LABELS: Record<ShelfStatus, string> = {
  WANT_TO_READ: "Want to Read",
  READING: "Reading",
  FINISHED: "Finished",
};
