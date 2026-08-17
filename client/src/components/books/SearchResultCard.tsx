import { BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SHELF_LABELS, SHELF_STATUSES } from "@/lib/shelf";
import { STATUS_DOT_CLASSES } from "./ShelfBadge";
import { cn } from "@/lib/utils";
import type { OpenLibraryResult, ShelfStatus } from "@/types";

interface SearchResultCardProps {
  result: OpenLibraryResult;
  added: boolean;
  onAdd: (shelfStatus: ShelfStatus) => void;
  index?: number;
}

const STAGGER_STEP_MS = 25;
const STAGGER_CAP_MS = 300;

export function SearchResultCard({ result, added, onAdd, index = 0 }: SearchResultCardProps) {
  const delay = Math.min(index * STAGGER_STEP_MS, STAGGER_CAP_MS);

  return (
    <Card
      className="h-full origin-center gap-0 overflow-hidden p-0 animate-card-enter transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-primary/25"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex aspect-[2/3] items-center justify-center bg-muted">
        {result.coverUrl ? (
          <img src={result.coverUrl} alt={result.title} className="size-full object-cover" />
        ) : (
          <BookOpen className="size-8 text-muted-foreground" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex-1">
          <p className="line-clamp-2 text-sm font-medium leading-snug">{result.title}</p>
          {result.author && <p className="line-clamp-1 text-xs text-muted-foreground">{result.author}</p>}
          {result.publishYear && <p className="text-xs text-muted-foreground">{result.publishYear}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant={added ? "secondary" : "default"}
              disabled={added}
              className={cn("w-full", !added && "glow-border")}
            >
              <Plus />
              {added ? "Added" : "Add to library"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {SHELF_STATUSES.map((status) => (
              <DropdownMenuItem key={status} onSelect={() => onAdd(status)}>
                <span className={cn("size-2 rounded-full", STATUS_DOT_CLASSES[status])} />
                {SHELF_LABELS[status]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
