import { useState, type FormEvent } from "react";
import { Search as SearchIcon, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchResultCard } from "@/components/books/SearchResultCard";
import { CustomBookForm } from "@/components/books/CustomBookForm";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import type { OpenLibraryResult, ShelfStatus } from "@/types";

export function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<OpenLibraryResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [addedKeys, setAddedKeys] = useState<Set<string>>(new Set());
  const [customOpen, setCustomOpen] = useState(false);

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const data = await booksApi.searchBooks(query.trim());
      setResults(data);
      setHasSearched(true);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Search failed");
    } finally {
      setIsSearching(false);
    }
  }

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex flex-1 max-w-md gap-2">
          <Input
            placeholder="Search by title or author…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" disabled={isSearching}>
            <SearchIcon />
            Search
          </Button>
        </form>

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

      {hasSearched && results.length === 0 && !isSearching && (
        <p className="text-sm text-muted-foreground">
          No results for "{query}". You can add it yourself instead.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {results.map((result) => (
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
