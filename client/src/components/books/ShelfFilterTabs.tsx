import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SHELF_LABELS, SHELF_STATUSES } from "@/lib/shelf";
import type { ShelfStatus } from "@/types";

interface ShelfFilterTabsProps {
  value: ShelfStatus | "ALL";
  onChange: (value: ShelfStatus | "ALL") => void;
}

export function ShelfFilterTabs({ value, onChange }: ShelfFilterTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as ShelfStatus | "ALL")}>
      <TabsList>
        <TabsTrigger value="ALL">All</TabsTrigger>
        {SHELF_STATUSES.map((status) => (
          <TabsTrigger key={status} value={status}>
            {SHELF_LABELS[status]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
