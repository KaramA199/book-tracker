import { useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookCover } from "@/types";

export function CoverGallery({ covers, title }: { covers: BookCover[]; title: string }) {
  const sorted = [...covers].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const [active, setActive] = useState(0);
  const current = sorted[active];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
        {current ? (
          <img src={current.url} alt={title} className="size-full object-cover" />
        ) : (
          <BookOpen className="size-10 text-muted-foreground" />
        )}
      </div>
      {sorted.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {sorted.map((cover, i) => (
            <button
              key={cover.id}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-11 shrink-0 overflow-hidden rounded-md ring-1 ring-border",
                i === active && "ring-2 ring-primary",
              )}
            >
              <img src={cover.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
