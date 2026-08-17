import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShelfFilterTabs } from "@/components/books/ShelfFilterTabs";
import { BookCard } from "@/components/books/BookCard";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import type { BookEntry, ShelfStatus } from "@/types";

export function LibraryPage() {
  const [filter, setFilter] = useState<ShelfStatus | "ALL">("ALL");
  const [entries, setEntries] = useState<BookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    booksApi
      .listLibrary(filter === "ALL" ? undefined : filter)
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : "Couldn't load your library");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-foreground">Your Library</h1>
        <ShelfFilterTabs value={filter} onChange={setFilter} />
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing here yet. Head to Search to add a book.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {entries.map((entry) => (
            <BookCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
