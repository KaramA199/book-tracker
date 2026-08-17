import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ShelfBadge } from "./ShelfBadge";
import type { BookEntry } from "@/types";

export function BookCard({ entry }: { entry: BookEntry }) {
  const cover = entry.book.covers.find((c) => c.isPrimary) ?? entry.book.covers[0];

  return (
    <Link to={`/books/${entry.id}`} viewTransition>
      <Card className="h-full gap-0 overflow-hidden p-0 transition-shadow hover:shadow-md">
        <div className="flex aspect-[2/3] items-center justify-center bg-muted">
          {cover ? (
            <img src={cover.url} alt={entry.book.title} className="size-full object-cover" />
          ) : (
            <BookOpen className="size-8 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-col gap-1 p-3">
          <p className="line-clamp-2 text-sm font-medium leading-snug">{entry.book.title}</p>
          {entry.book.author && (
            <p className="line-clamp-1 text-xs text-muted-foreground">{entry.book.author}</p>
          )}
          <ShelfBadge status={entry.shelfStatus} />
        </div>
      </Card>
    </Link>
  );
}
