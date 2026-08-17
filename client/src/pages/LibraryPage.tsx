import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ShelfFilterTabs } from "@/components/books/ShelfFilterTabs";
import { BookCard } from "@/components/books/BookCard";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import { randomBookSuggestion } from "@/lib/bookSuggestions";
import type { BookEntry, ShelfStatus } from "@/types";

const EMPTY_COPY: Record<ShelfStatus | "ALL", string> = {
  ALL: "",
  WANT_TO_READ: "Is this empty because there are no more books for you to read? Unlikely — go find something.",
  READING: "Not in the middle of anything right now? Bold. Search for your next one.",
  FINISHED: "Finish your first book and it'll land here. We'll wait.",
};

export function LibraryPage() {
  const [filter, setFilter] = useState<ShelfStatus | "ALL">("ALL");
  const [entries, setEntries] = useState<BookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const suggestion = useMemo(randomBookSuggestion, []);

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
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground">Your Library</h1>
        <ShelfFilterTabs value={filter} onChange={setFilter} />
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {filter === "ALL" ? (
            <>
              Nothing here yet — why not try{" "}
              <Link
                to={`/search?q=${encodeURIComponent(suggestion)}`}
                viewTransition
                className="text-foreground underline underline-offset-4"
              >
                {suggestion}
              </Link>
              ?
            </>
          ) : (
            EMPTY_COPY[filter]
          )}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {entries.map((entry) => (
            <BookCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
