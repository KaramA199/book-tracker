import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon, Loader2, PlusCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchResultCard } from "@/components/books/SearchResultCard";
import { CustomBookForm } from "@/components/books/CustomBookForm";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import type { OpenLibraryResult, ShelfStatus } from "@/types";

const SEARCH_DEBOUNCE_MS = 350;

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [trending, setTrending] = useState<OpenLibraryResult[]>([]);
  const [results, setResults] = useState<OpenLibraryResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addedKeys, setAddedKeys] = useState<Set<string>>(new Set());
  const [customOpen, setCustomOpen] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    booksApi.getTrendingBooks().then(setTrending).catch(() => {
      // Popular-books is a nice-to-have on top of search — fail quietly if it's unavailable.
    });
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsSearching(true);
    const timer = setTimeout(() => {
      booksApi
        .searchBooks(trimmed)
        .then((data) => {
          if (requestIdRef.current === requestId) setResults(data);
        })
        .catch((err) => {
          if (requestIdRef.current === requestId) {
            toast.error(err instanceof ApiError ? err.message : "Search failed");
          }
        })
        .finally(() => {
          if (requestIdRef.current === requestId) setIsSearching(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  async function handleAdd(result: OpenLibraryResult, shelfStatus: ShelfStatus) {
    try {
      await booksApi.addBook({
        olKey: result.olKey,
        title: result.title,
        author: result.author,
        coverUrl: result.coverUrl,
        publishYear: result.publishYear,
        genre: result.genre,
        shelfStatus,
      });
      setAddedKeys((prev) => new Set(prev).add(result.olKey));
      toast.success(`Added "${result.title}" to your library`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setAddedKeys((prev) => new Set(prev).add(result.olKey));
        toast.info("Already in your library");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Couldn't add that book");
      }
    }
  }

  const showingTrending = query.trim().length === 0;
  const displayed = showingTrending ? trending : results;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative max-w-md flex-1">
          {isSearching ? (
            <Loader2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : (
            <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            placeholder="Search by title or author…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Dialog open={customOpen} onOpenChange={setCustomOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <PlusCircle />
              Can't find it? Add your own
            </Button>
          </DialogTrigger>
          <DialogContent>
            <CustomBookForm
              onCreated={() => {
                setCustomOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {showingTrending && trending.length > 0 && (
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4" />
          Popular right now
        </div>
      )}

      {!showingTrending && !isSearching && results.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No results for "{query}" — try different words, or add it yourself using the button above.
        </p>
      )}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {displayed.map((result) => (
          <SearchResultCard
            key={result.olKey}
            result={result}
            added={addedKeys.has(result.olKey)}
            onAdd={(shelfStatus) => handleAdd(result, shelfStatus)}
          />
        ))}
      </div>
    </div>
  );
}
